import { hash, verify } from "@node-rs/argon2";
import { SESSION_TTL_MS } from "../configs/constants.js";
import { sessionRepository, userRepository, type UserRow } from "../repositories/user.repository.js";
import { conflict, isUniqueViolation, unauthorized } from "../utils/errors.js";
import { randomToken, sha256 } from "../utils/crypto.js";
import { canonicalState, type NigerianState } from "../utils/states.js";
import type { AuthUser, PublicUser } from "../types/user.js";

/** OWASP-recommended Argon2id parameters. */
const ARGON = { memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

/** Verified against when the email is unknown, so response time doesn't reveal which emails exist. */
let dummyHash: Promise<string> | null = null;
const getDummyHash = () => (dummyHash ??= hash("naijavotes-timing-equaliser", ARGON));

async function issueSession(userId: string) {
  const token = randomToken();
  await sessionRepository.create(userId, sha256(token), new Date(Date.now() + SESSION_TTL_MS));
  return token;
}

export function toAuthUser(u: UserRow): AuthUser {
  return { id: u.id, firstName: u.firstName, lastName: u.lastName, email: u.email, verifiedAt: u.verifiedAt, state: canonicalState(u.state) };
}

export async function toPublicUser(u: AuthUser, ballot?: Record<string, string>): Promise<PublicUser> {
  const votes = ballot ?? (await userRepository.votesByUser(u.id));
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    verified: u.verifiedAt !== null,
    state: u.state,
    votedIn: Object.keys(votes),
    votes,
  };
}

export const authService = {
  async signup(input: { firstName: string; lastName: string; email: string; password: string; state: NigerianState }) {
    const passwordHash = await hash(input.password, ARGON);
    let user: UserRow;
    try {
      user = await userRepository.create({
        firstName: input.firstName,
        lastName: input.lastName,
        email: input.email,
        state: input.state,
        passwordHash,
      });
    } catch (e) {
      if (isUniqueViolation(e)) throw conflict("That email already has an account.", { email: "Already registered. Sign in instead." });
      throw e;
    }
    const token = await issueSession(user.id);
    return { token, user: await toPublicUser(toAuthUser(user), {}) };
  },

  async login(input: { email: string; password: string }) {
    const user = await userRepository.findByEmail(input.email);
    const ok = user ? await verify(user.passwordHash, input.password) : (await verify(await getDummyHash(), input.password), false);
    if (!user || !ok) throw unauthorized("That email and password don't match.");
    const token = await issueSession(user.id);
    return { token, user: await toPublicUser(toAuthUser(user)) };
  },

  async authenticate(token: string) {
    const tokenHash = sha256(token);
    const user = await sessionRepository.findUserByTokenHash(tokenHash);
    return user ? { user: toAuthUser(user), tokenHash } : null;
  },

  logout(tokenHash: string) {
    return sessionRepository.deleteByTokenHash(tokenHash);
  },
};
