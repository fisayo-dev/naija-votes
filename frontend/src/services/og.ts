import "server-only";
import { publicDataUri } from "@/lib/og";
import { getElection, getParty } from "@/services/elections";
import type { OgCandidate } from "@/components/og/podium-card";
import type { Candidate } from "@/types/election";

/** Presidential share card: Atiku, Obi, Tinubu (left, centre, right). Not a ranking. */
const PRESIDENTIAL_FEATURED = ["presidential-2027-adc", "presidential-2027-ndc", "presidential-2027-apc"];
/** Governorship cards: best-known parties first, then candidates with photos. */
const PROMINENT = ["APC", "ADC", "NDC", "APM", "PDP", "LP"];

export async function toOg(c: Candidate): Promise<OgCandidate> {
  const [photo, partyLogo] = await Promise.all([publicDataUri(c.candidate.photo), publicDataUri(getParty(c.party).logo)]);
  return { name: c.candidate.name, party: c.party, photo, partyLogo };
}

export async function ogPodium(electionId: string): Promise<OgCandidate[]> {
  const election = getElection(electionId);
  if (!election) return [];
  let picks: Candidate[];
  if (election.type === "presidential") {
    picks = PRESIDENTIAL_FEATURED.map((id) => election.candidates.find((c) => c.id === id)).filter((c): c is Candidate => !!c);
  } else {
    const top = [...election.candidates]
      .sort(
        (a, b) =>
          (PROMINENT.indexOf(a.party) + 1 || 99) - (PROMINENT.indexOf(b.party) + 1 || 99) ||
          Number(!!b.candidate.photo) - Number(!!a.candidate.photo),
      )
      .slice(0, 3);
    // Most prominent in the centre.
    picks = [top[1], top[0], top[2]].filter((c): c is Candidate => !!c);
  }
  return Promise.all(picks.map(toOg));
}
