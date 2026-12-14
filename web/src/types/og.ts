/** A person on a share image, with images inlined as data URIs (Satori can't read local URLs). */
export type OgFace = { name: string; photo: string | null };

/** A candidate on the "I voted for" card. */
export type OgCandidate = OgFace & { party: string; partyLogo: string | null };
