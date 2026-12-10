import { electionRepository } from "../repositories/election.repository.js";
import { voteRepository } from "../repositories/vote.repository.js";
import { conflict, forbidden, isUniqueViolation, notFound } from "../utils/errors.js";
import { tallyService } from "./tally.service.js";
import type { AuthUser } from "../types/user.js";

export const voteService = {
  async cast(user: AuthUser, electionId: string, candidateId: string) {
    if (!user.verifiedAt) throw forbidden("Verify your voter's card before you vote.");

    const [election, candidate] = await Promise.all([
      electionRepository.findById(electionId),
      electionRepository.findCandidate(electionId, candidateId),
    ]);
    if (!election) throw notFound("Election not found.");
    if (!candidate) throw notFound("That candidate isn't on this ballot.");
    if (election.type === "governorship" && election.state !== user.state) {
      throw forbidden(`Only voters registered in ${election.state} can vote in this race.`);
    }

    try {
      await voteRepository.create({ userId: user.id, electionId, candidateId });
    } catch (e) {
      // The unique (user_id, election_id) constraint is the real guard against double voting.
      if (isUniqueViolation(e)) throw conflict("You've already voted in this race.");
      throw e;
    }
    tallyService.invalidate(electionId);
  },
};
