import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

const PUBLIC = path.join(process.cwd(), "public");
const MIME: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif" };

/** Inlines a /public image for ImageResponse (Satori can't read local URLs, or WebP). */
export async function publicDataUri(publicPath: string | null): Promise<string | null> {
  if (!publicPath) return null;
  const mime = MIME[path.extname(publicPath).toLowerCase()];
  if (!mime) return null;
  try {
    return `data:${mime};base64,${(await readFile(path.join(PUBLIC, publicPath))).toString("base64")}`;
  } catch {
    return null;
  }
}

/** Satori needs OTF/TTF, not WOFF2. Light for the headline (as on the hero), medium and semibold for the rest. */
export async function ogFonts() {
  const [light, medium, semibold] = await Promise.all(
    ["Aspekta-300.otf", "Aspekta-500.otf", "Aspekta-600.otf"].map((f) => readFile(path.join(PUBLIC, "fonts", f))),
  );
  return [
    { name: "Aspekta", data: light, weight: 300 as const, style: "normal" as const },
    { name: "Aspekta", data: medium, weight: 500 as const, style: "normal" as const },
    { name: "Aspekta", data: semibold, weight: 600 as const, style: "normal" as const },
  ];
}

export const OG_SIZE = { width: 1200, height: 630 };
