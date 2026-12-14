/**
 * Builds src/data/elections.json for the 2027 Nigerian general election:
 *  - presidential tickets: INEC final list (Sept 2026) as tabulated on Wikipedia
 *  - governorship tickets: scripts/data/inec-governorship-2027.json
 *    (generated from INEC PDFs by scripts/inec_governorship_2027.py)
 *  - photos + party logos: Wikipedia, only when an article is a confident match
 *  - more photos: scripts/data/candidate-photos.json, checked by hand, each with its source
 *
 * Run: node scripts/scrape-candidates.ts
 * Only re-apply candidate-photos.json to the existing data: node scripts/scrape-candidates.ts --photos-only
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const API = "https://en.wikipedia.org/w/api.php";
const UA = "naijavotes-scraper/0.2 (educational election simulation)";
const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public/images");
const OUT = path.join(ROOT, "src/data/elections.json");
const INEC_GOV = path.join(import.meta.dirname, "data/inec-governorship-2027.json");
const PHOTO_LIST = path.join(import.meta.dirname, "data/candidate-photos.json");

/** INEC party code → [display name, Wikipedia article]. */
const PARTIES: Record<string, [string, string]> = {
  A: ["Accord", "Accord (Nigeria)"],
  AA: ["Action Alliance", "Action Alliance (Nigeria)"],
  AAC: ["African Action Congress", "African Action Congress"],
  ADC: ["African Democratic Congress", "African Democratic Congress"],
  ADP: ["Action Democratic Party", "Action Democratic Party (Nigeria)"],
  APC: ["All Progressives Congress", "All Progressives Congress"],
  APGA: ["All Progressives Grand Alliance", "All Progressives Grand Alliance"],
  APM: ["Allied Peoples Movement", "Allied Peoples Movement"],
  APP: ["Action Peoples Party", "Action Peoples Party"],
  BP: ["Boot Party", "Boot Party"],
  DLA: ["Democratic Leadership Alliance", "Democratic Leadership Alliance"],
  LP: ["Labour Party", "Labour Party (Nigeria)"],
  NDC: ["Nigeria Democratic Congress", "Nigeria Democratic Congress"],
  NDP: ["National Democratic Party", "National Democratic Party (Nigeria)"],
  NNPP: ["New Nigeria Peoples Party", "New Nigeria People's Party"],
  NRM: ["National Rescue Movement", "National Rescue Movement"],
  PDP: ["Peoples Democratic Party", "Peoples Democratic Party (Nigeria)"],
  PRP: ["Peoples Redemption Party", "People's Redemption Party"],
  SDP: ["Social Democratic Party", "Social Democratic Party (Nigeria)"],
  YP: ["Youth Party", "Youth Party (Nigeria)"],
  YPP: ["Young Progressives Party", "Young Progressives Party"],
  ZLP: ["Zenith Labour Party", "Zenith Labour Party"],
};

/** Governorship parties whose candidates we try to find photos for. */
/**
 * Manual fixes for the automatic matcher, keyed by INEC name.
 * string = known article; null = never match (namesakes, father/son, etc).
 */
const ARTICLE_OVERRIDES: Record<string, string | null> = {
  "Oluseyi Abiodun Makinde": "Seyi Makinde",
  "Sule Mustapha Lamido": null, // the son, not former governor Sule Lamido
  "Uba Sani Abdullahi": null, // not Kaduna governor Uba Sani
};

const PHOTO_PARTIES = new Set(["APC", "PDP", "ADC", "LP", "NDC", "APM", "NNPP", "APGA", "SDP", "A"]);

type Person = { name: string; age?: number | null; gender?: string | null; wiki?: string | null };
type Ticket = { party: string; candidate: Person; runningMate: Person | null };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(params: Record<string, string>) {
  const url = `${API}?${new URLSearchParams({ format: "json", formatversion: "2", ...params })}`;
  for (let attempt = 0; attempt < 7; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } }).catch(() => null);
    if (res?.ok) {
      await sleep(350);
      return res.json();
    }
    await sleep(4000 * 2 ** attempt);
  }
  throw new Error(`Wikipedia API failed: ${url}`);
}

const slugify = (s: string) =>
  s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const tokens = (s: string) =>
  new Set(s.replace(/\(.*?\)/g, "").toLowerCase().split(/[^a-z']+/).filter((t) => t.length > 1));

/** Presidential tickets from the INEC table on the 2027 presidential page. */
async function presidentialTickets(): Promise<Ticket[]> {
  const d = await api({ action: "parse", page: "2027 Nigerian presidential election", prop: "wikitext" });
  const text: string = d.parse.wikitext;
  const section = text.slice(text.indexOf("== Political parties and candidates =="));
  const table = section.slice(section.indexOf("{|"), section.indexOf("|}"));
  const tickets: Ticket[] = [];
  for (const row of table.split("|-").slice(2)) {
    const cells = row.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("|")).map((l) => l.slice(1).trim());
    if (cells.length < 3) continue;
    const code = cells[0].match(/\(([A-Z]+)\)\s*$/)?.[1];
    if (!code) continue;
    tickets.push({ party: code, candidate: { name: cells[1] }, runningMate: { name: cells[2] } });
  }
  // Linked articles from the infobox give exact matches for the major tickets.
  for (const m of text.matchAll(/\|\s*(nominee|running_mate)\d+\s*=\s*\[\[([^\]|]+)/g)) {
    const article = m[2];
    for (const t of tickets)
      for (const p of [t.candidate, t.runningMate])
        if (p && [...tokens(article)].every((tk) => tokens(p.name).has(tk))) p.wiki = article;
  }
  return tickets;
}

/** Finds a Wikipedia article for a person; returns null unless it's a confident match. */
async function findArticle(name: string, context: string): Promise<string | null> {
  const d = await api({ action: "query", list: "search", srsearch: `${name} Nigerian politician ${context}`, srlimit: "3" });
  const nameTokens = tokens(name);
  for (const hit of d.query.search as { title: string; snippet: string }[]) {
    const titleTokens = tokens(hit.title);
    if (titleTokens.size < 2) continue;
    if (![...titleTokens].every((t) => nameTokens.has(t))) continue;
    if (!/niger/i.test(hit.snippet + hit.title) && !/nigeria/i.test(context)) continue;
    return hit.title;
  }
  return null;
}

/** Governorship matches must mention the candidate's state in the article intro. */
async function dropOffStateMatches(matches: [Person, string][]) {
  for (let i = 0; i < matches.length; i += 20) {
    const batch = matches.slice(i, i + 20);
    const d = await api({
      action: "query", prop: "extracts", exintro: "1", explaintext: "1", exlimit: "20",
      titles: batch.map(([p]) => p.wiki!).join("|"), redirects: "1",
    });
    const alias = new Map<string, string>();
    for (const r of [...(d.query.normalized ?? []), ...(d.query.redirects ?? [])]) alias.set(r.to, r.from);
    const intro = new Map<string, string>();
    for (const page of d.query.pages) {
      let t = page.title;
      while (alias.has(t)) t = alias.get(t)!;
      intro.set(t, page.extract ?? "");
    }
    for (const [person, context] of batch) {
      const state = context.replace(/ State$/, "");
      if (!intro.get(person.wiki!)?.includes(state)) {
        console.log(`  rejected ${person.name} → ${person.wiki} (no mention of ${state})`);
        person.wiki = null;
      }
    }
  }
}

/** Lead image per title; falls back to the infobox `image`/`logo` (non-free files). */
async function images(titles: string[], size: number, field: "image" | "logo"): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const unique = [...new Set(titles)];
  const unresolved: string[] = [];
  for (let i = 0; i < unique.length; i += 50) {
    const d = await api({
      action: "query", prop: "pageimages|revisions", piprop: "thumbnail", pithumbsize: String(size),
      rvprop: "content", rvslots: "main", titles: unique.slice(i, i + 50).join("|"), redirects: "1",
    });
    const alias = new Map<string, string>();
    for (const r of [...(d.query.normalized ?? []), ...(d.query.redirects ?? [])]) alias.set(r.to, r.from);
    const original = (t: string) => { while (alias.has(t)) t = alias.get(t)!; return t; };
    for (const p of d.query.pages) {
      if (p.thumbnail) { out.set(original(p.title), p.thumbnail.source); continue; }
      const content: string | undefined = p.revisions?.[0]?.slots?.main?.content;
      const m = content?.match(new RegExp(String.raw`\|\s*${field}\s*=\s*(?:\[\[)?(?:File:|Image:)?([^|\]\n]+\.(?:png|jpe?g|svg|gif|webp))`, "i"));
      if (m) unresolved.push(`${original(p.title)}\u0000File:${m[1].trim()}`);
    }
  }
  for (let i = 0; i < unresolved.length; i += 50) {
    const batch = unresolved.slice(i, i + 50).map((s) => s.split("\u0000"));
    const d = await api({
      action: "query", prop: "imageinfo", iiprop: "url", iiurlwidth: String(size),
      titles: batch.map(([, f]) => f).join("|"),
    });
    const norm = new Map<string, string>((d.query.normalized ?? []).map((r: { from: string; to: string }) => [r.to, r.from]));
    const urlByFile = new Map<string, string>();
    for (const p of d.query.pages) {
      const info = p.imageinfo?.[0];
      if (info) urlByFile.set(norm.get(p.title) ?? p.title, info.thumburl ?? info.url);
    }
    for (const [title, file] of batch) if (urlByFile.has(file)) out.set(title, urlByFile.get(file)!);
  }
  return out;
}

async function download(url: string, dir: string, slug: string): Promise<string | null> {
  const ext = (path.extname(new URL(url).pathname).toLowerCase() || ".jpg").replace(".jpeg", ".jpg");
  const file = path.join(IMG_DIR, dir, `${slug}${ext}`);
  const publicPath = `/images/${dir}/${slug}${ext}`;
  if (existsSync(file)) return publicPath;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } }).catch(() => null);
    if (res?.ok) {
      await writeFile(file, Buffer.from(await res.arrayBuffer()));
      await sleep(200);
      return publicPath;
    }
    await sleep(3000 * 2 ** attempt);
  }
  console.warn(`  could not download ${url}`);
  return null;
}

type PhotoSource = { credit: string; url: string };
type OutPerson = { name: string; photo: string | null; photoSource: PhotoSource | null; wikipedia: string | null };
type OutCandidate = { id: string; candidate: OutPerson | null; runningMate: OutPerson | null };
type OutData = { elections: { candidates: OutCandidate[] }[] };

/**
 * One entry of candidate-photos.json: a photo found outside Wikipedia (image already saved in
 * public/images/candidates) or a correction. `photo: null` / `wikipedia: null` remove a wrong match.
 */
type PhotoEntry = {
  id: string;
  role: "candidate" | "runningMate";
  name: string;
  photo?: string | null;
  credit?: string;
  source?: string;
  wikipedia?: null;
  note?: string;
};

/** Applies the hand-checked photo list; the INEC name must match so a reordered list fails loudly. */
async function applyPhotoList(data: OutData) {
  const entries: PhotoEntry[] = JSON.parse(await readFile(PHOTO_LIST, "utf8"));
  const byId = new Map(data.elections.flatMap((e) => e.candidates).map((c) => [c.id, c]));
  for (const c of byId.values())
    for (const p of [c.candidate, c.runningMate])
      if (p) p.photoSource ??= p.photo && p.wikipedia ? { credit: "Wikipedia", url: p.wikipedia } : null;
  for (const entry of entries) {
    const person = byId.get(entry.id)?.[entry.role];
    if (!person || person.name !== entry.name) throw new Error(`candidate-photos.json: no ${entry.role} "${entry.name}" in ${entry.id}`);
    if ("wikipedia" in entry) person.wikipedia = null;
    if ("photo" in entry) {
      person.photo = entry.photo ?? null;
      person.photoSource = entry.photo ? { credit: entry.credit!, url: entry.source! } : null;
    }
  }
  console.log(`applied ${entries.length} entries from candidate-photos.json`);
}

async function main() {
  if (process.argv.includes("--photos-only")) {
    const data: OutData = JSON.parse(await readFile(OUT, "utf8"));
    await applyPhotoList(data);
    await writeFile(OUT, JSON.stringify(data, null, 2));
    return;
  }
  await mkdir(path.join(IMG_DIR, "candidates"), { recursive: true });
  await mkdir(path.join(IMG_DIR, "parties"), { recursive: true });
  await mkdir(path.dirname(OUT), { recursive: true });

  const presidential = await presidentialTickets();
  console.log(`presidential: ${presidential.length} tickets`);
  const governorship: Record<string, Ticket[]> = JSON.parse(await readFile(INEC_GOV, "utf8"));

  // Resolve Wikipedia articles: every presidential ticket, plus major-party governorship candidates.
  const lookups: [Person, string][] = [];
  for (const t of presidential)
    for (const p of [t.candidate, t.runningMate]) if (p && !p.wiki) lookups.push([p, "Nigeria"]);
  for (const [state, tickets] of Object.entries(governorship))
    for (const t of tickets) if (PHOTO_PARTIES.has(t.party)) lookups.push([t.candidate, `${state} State`]);
  console.log(`resolving ${lookups.length} people on Wikipedia…`);
  for (const [person, context] of lookups)
    person.wiki = person.name in ARTICLE_OVERRIDES ? ARTICLE_OVERRIDES[person.name] : await findArticle(person.name, context);
  await dropOffStateMatches(lookups.filter(([p, ctx]) => p.wiki && ctx !== "Nigeria" && !(p.name in ARTICLE_OVERRIDES)));

  const everyone = [...presidential, ...Object.values(governorship).flat()]
    .flatMap((t) => [t.candidate, t.runningMate]).filter((p): p is Person => !!p);
  const photoUrls = await images(everyone.flatMap((p) => (p.wiki ? [p.wiki] : [])), 480, "image");
  const usedCodes = new Set([...presidential, ...Object.values(governorship).flat()].map((t) => t.party));
  const logoUrls = await images([...usedCodes].map((c) => PARTIES[c]?.[1]).filter(Boolean), 256, "logo");

  const parties: Record<string, { code: string; name: string; logo: string | null }> = {};
  for (const code of [...usedCodes].sort()) {
    const [name, article] = PARTIES[code] ?? [code, ""];
    if (!PARTIES[code]) console.warn(`  unknown party code ${code}`);
    const src = article ? logoUrls.get(article) : undefined;
    parties[code] = { code, name, logo: src ? await download(src, "parties", slugify(code)) : null };
  }

  const toPerson = async (p: Person | null) => {
    if (!p) return null;
    const src = p.wiki ? photoUrls.get(p.wiki) : undefined;
    const wikipedia = p.wiki ? `https://en.wikipedia.org/wiki/${encodeURIComponent(p.wiki.replaceAll(" ", "_"))}` : null;
    const photo = src ? await download(src, "candidates", slugify(p.name)) : null;
    return {
      name: p.name,
      age: p.age ?? null,
      gender: p.gender ?? null,
      photo,
      photoSource: photo && wikipedia ? { credit: "Wikipedia", url: wikipedia } : null,
      wikipedia,
    };
  };
  const toCandidates = async (id: string, tickets: Ticket[]) =>
    Promise.all(tickets.map(async (t) => ({
      id: `${id}-${slugify(t.party)}`,
      party: t.party,
      candidate: await toPerson(t.candidate),
      runningMate: await toPerson(t.runningMate),
    })));

  type Race = { id: string; type: string; state: string | null; year: number; source: string; candidates: Awaited<ReturnType<typeof toCandidates>> };
  const elections: Race[] = [
    {
      id: "presidential-2027", type: "presidential", state: null, year: 2027,
      source: "INEC final list of presidential candidates (Sept 2026)",
      candidates: await toCandidates("presidential-2027", presidential),
    },
  ];
  for (const [state, tickets] of Object.entries(governorship)) {
    const id = `governorship-2027-${slugify(state)}`;
    elections.push({
      id, type: "governorship", state, year: 2027,
      source: `INEC final list of governorship candidates, ${state} State`,
      candidates: await toCandidates(id, tickets),
    });
  }

  await applyPhotoList({ elections });
  await writeFile(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), parties, elections }, null, 2));
  const people = elections.flatMap((e) => e.candidates.flatMap((c) => [c.candidate, c.runningMate])).filter(Boolean);
  console.log(`wrote ${elections.length} elections, ${people.length} people (${people.filter((p) => p!.photo).length} with photos), ${Object.keys(parties).length} parties (${Object.values(parties).filter((p) => p.logo).length} with logos)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
