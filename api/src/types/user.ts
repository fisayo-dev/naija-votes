/** What the API sends about a user. Matches the frontend's `User` type. */
export type PublicUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  verified: boolean;
  state: string | null;
  votedIn: string[];
  /** Election id -> the candidate this user voted for. Only ever sent to the user themselves. */
  votes: Record<string, string>;
};

/** The signed-in user attached to a request by `requireAuth`. */
export type AuthUser = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  verifiedAt: Date | null;
  state: string | null;
};
