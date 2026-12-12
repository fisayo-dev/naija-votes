import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const verifiedLagosUser = {
  id: "11111111-1111-4111-8111-111111111111",
  firstName: "Ada",
  lastName: "Obi",
  email: "ada@example.com",
  passwordHash: "x",
  verifiedAt: new Date(),
  state: "Lagos",
  identityHash: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mocks = vi.hoisted(() => ({
  findUserByTokenHash: vi.fn(),
  createUser: vi.fn(),
  createVote: vi.fn(),
  findElection: vi.fn(),
  findCandidate: vi.fn(),
  votesByUser: vi.fn(),
}));

vi.mock("../src/repositories/user.repository.js", () => ({
  userRepository: {
    create: mocks.createUser,
    findByEmail: vi.fn().mockResolvedValue(null),
    markVerified: vi.fn(),
    votesByUser: mocks.votesByUser,
  },
  sessionRepository: {
    create: vi.fn(),
    findUserByTokenHash: mocks.findUserByTokenHash,
    deleteByTokenHash: vi.fn(),
    deleteExpired: vi.fn(),
  },
}));
vi.mock("../src/repositories/vote.repository.js", () => ({
  voteRepository: { create: mocks.createVote, countByCandidate: vi.fn().mockResolvedValue([]) },
}));
vi.mock("../src/repositories/election.repository.js", () => ({
  electionRepository: {
    findById: mocks.findElection,
    findCandidate: mocks.findCandidate,
    allIds: vi.fn().mockResolvedValue(["presidential-2027", "governorship-2027-kano"]),
  },
}));

const { createApp } = await import("../src/app.js");
const app = createApp();
const auth = { Authorization: `Bearer ${"a".repeat(43)}` };
const signupBody = { firstName: "Ada", lastName: "Obi", email: "ada@example.com", password: "correct horse", state: "Kano" };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.findUserByTokenHash.mockResolvedValue(verifiedLagosUser);
  mocks.findCandidate.mockResolvedValue({ id: "c" });
  mocks.votesByUser.mockResolvedValue({});
});

describe("errors", () => {
  it("unknown routes return the standard error shape", async () => {
    const res = await request(app).get("/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { message: "Route not found." } });
  });

  it("malformed JSON is a 400, not a 500", async () => {
    const res = await request(app).post("/v1/auth/login").set("Content-Type", "application/json").send("{bad");
    expect(res.status).toBe(400);
  });
});

describe("auth", () => {
  it("signup returns per-field errors", async () => {
    const res = await request(app).post("/v1/auth/signup").send({ firstName: "A", lastName: "Obi", email: "nope", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.error.fields).toMatchObject({
      firstName: expect.any(String),
      email: expect.any(String),
      password: expect.any(String),
      state: expect.any(String),
    });
  });

  it("signup rejects a state that isn't Nigerian", async () => {
    const res = await request(app).post("/v1/auth/signup").send({ ...signupBody, state: "Texas" });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.state).toBe("Pick your state");
  });

  it("signup returns a token and never the password hash", async () => {
    mocks.createUser.mockResolvedValue({ ...verifiedLagosUser, verifiedAt: null, state: "Kano" });
    const res = await request(app).post("/v1/auth/signup").send({ ...signupBody, email: "ADA@example.com " });
    expect(res.status).toBe(201);
    expect(res.body.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(res.body.user).toMatchObject({ email: "ada@example.com", verified: false, state: "Kano", votedIn: [], votes: {} });
    expect(JSON.stringify(res.body)).not.toContain("passwordHash");
    expect(mocks.createUser.mock.calls[0]![0]).toMatchObject({ state: "Kano", passwordHash: expect.stringMatching(/^\$argon2id\$/) });
  });

  it("duplicate email is a 409 with a field error", async () => {
    mocks.createUser.mockRejectedValue(Object.assign(new Error("dup"), { cause: { code: "23505" } }));
    const res = await request(app).post("/v1/auth/signup").send(signupBody);
    expect(res.status).toBe(409);
    expect(res.body.error.fields.email).toBeDefined();
  });

  it("login with an unknown email is a generic 401", async () => {
    const res = await request(app).post("/v1/auth/login").send({ email: "who@example.com", password: "whatever" });
    expect(res.status).toBe(401);
  });

  it("me requires a bearer token", async () => {
    expect((await request(app).get("/v1/auth/me")).status).toBe(401);
    mocks.findUserByTokenHash.mockResolvedValue(null);
    expect((await request(app).get("/v1/auth/me").set(auth)).status).toBe(401);
  });

  it("me returns the public user", async () => {
    const res = await request(app).get("/v1/auth/me").set(auth);
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: verifiedLagosUser.id, firstName: "Ada", lastName: "Obi", email: "ada@example.com", verified: true, state: "Lagos", votedIn: [], votes: {} });
  });

  it("me tells the voter who they voted for", async () => {
    mocks.votesByUser.mockResolvedValue({ "presidential-2027": "c" });
    const res = await request(app).get("/v1/auth/me").set(auth);
    expect(res.body.user).toMatchObject({ votedIn: ["presidential-2027"], votes: { "presidential-2027": "c" } });
  });
});

describe("votes", () => {
  const vote = (electionId: string) => request(app).post("/v1/votes").set(auth).send({ electionId, candidateId: "c" });

  it("records a presidential vote", async () => {
    mocks.findElection.mockResolvedValue({ id: "presidential-2027", type: "presidential", state: null });
    expect((await vote("presidential-2027")).status).toBe(201);
    expect(mocks.createVote).toHaveBeenCalledWith({ userId: verifiedLagosUser.id, electionId: "presidential-2027", candidateId: "c" });
  });

  it("blocks unverified voters", async () => {
    mocks.findUserByTokenHash.mockResolvedValue({ ...verifiedLagosUser, verifiedAt: null });
    expect((await vote("presidential-2027")).status).toBe(403);
    expect(mocks.createVote).not.toHaveBeenCalled();
  });

  it("blocks governorship votes from another state", async () => {
    mocks.findElection.mockResolvedValue({ id: "governorship-2027-kano", type: "governorship", state: "Kano" });
    expect((await vote("governorship-2027-kano")).status).toBe(403);
    expect(mocks.createVote).not.toHaveBeenCalled();
  });

  it("matches the voter's state whatever its stored casing", async () => {
    mocks.findUserByTokenHash.mockResolvedValue({ ...verifiedLagosUser, state: " ogun " });
    mocks.findElection.mockResolvedValue({ id: "governorship-2027-ogun", type: "governorship", state: "Ogun" });
    expect((await vote("governorship-2027-ogun")).status).toBe(201);
  });

  it("rejects candidates from another ballot", async () => {
    mocks.findElection.mockResolvedValue({ id: "presidential-2027", type: "presidential", state: null });
    mocks.findCandidate.mockResolvedValue(null);
    expect((await vote("presidential-2027")).status).toBe(404);
  });

  it("a second vote in the same race is a 409", async () => {
    mocks.findElection.mockResolvedValue({ id: "presidential-2027", type: "presidential", state: null });
    mocks.createVote.mockRejectedValue(Object.assign(new Error("dup"), { code: "23505" }));
    expect((await vote("presidential-2027")).status).toBe(409);
  });
});

describe("tally", () => {
  it("returns an empty tally for a real election", async () => {
    const res = await request(app).get("/v1/elections/presidential-2027/tally");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ electionId: "presidential-2027", totalVotes: 0, results: [] });
  });
  it("404s for unknown elections", async () => {
    expect((await request(app).get("/v1/elections/made-up/tally")).status).toBe(404);
  });
});

describe("webhook", () => {
  it("rejects unsigned requests", async () => {
    const res = await request(app).post("/v1/verification/webhook").set("Content-Type", "application/json").send('{"session_id":"x"}');
    expect(res.status).toBe(401);
  });
});
