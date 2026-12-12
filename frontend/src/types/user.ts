export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  /** True once Didit has approved the voter's card / ID scan. */
  verified: boolean;
  /** State picked at sign-up; decides which governorship race they can vote in. Null on older accounts. */
  state: string | null;
  /** Election ids this user has already voted in. */
  votedIn: string[];
  /** Election id -> the candidate this user voted for. */
  votes: Record<string, string>;
};

export type ActionState = {
  error?: string;
  fieldErrors?: Partial<Record<string, string>>;
} | null;
