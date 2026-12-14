export type ElectionType = "presidential" | "governorship";

export type Party = {
  code: string;
  name: string;
  logo: string | null;
};

export type Person = {
  name: string;
  age: number | null;
  gender: "M" | "F" | null;
  photo: string | null;
  /** Where `photo` came from: who published it and the page it was taken from. */
  photoSource: { credit: string; url: string } | null;
  wikipedia: string | null;
};

export type Candidate = {
  id: string;
  party: string;
  candidate: Person;
  runningMate: Person | null;
};

export type Election = {
  id: string;
  type: ElectionType;
  state: string | null;
  year: number;
  source: string;
  candidates: Candidate[];
};

export type ElectionSummary = Omit<Election, "candidates"> & {
  title: string;
  candidateCount: number;
  leaders: Pick<Candidate, "id" | "party" | "candidate">[];
};

export type Page<T> = {
  items: T[];
  nextCursor: number | null;
  total: number;
};

export type Tally = {
  electionId: string;
  totalVotes: number;
  results: { candidateId: string; votes: number }[];
  updatedAt: string;
};
