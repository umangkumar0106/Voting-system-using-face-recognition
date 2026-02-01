import { db } from "./db.js";
import { userSchema, candidateSchema, voteSchema } from "../shared/schema.js";
import { ObjectId, Collection } from "mongodb";

const usersCollection = db.collection("users");
const candidatesCollection = db.collection("candidates");
const votesCollection = db.collection("votes");

export class DatabaseStorage {
  async getUser(id) {
    if (!ObjectId.isValid(id)) return undefined;
    const user = await usersCollection.findOne({ _id: new ObjectId(id) });
    if (!user) return undefined;
    const { _id, ...rest } = user;
    return {
      ...rest,
      id: _id.toString()
    };
  }

  async getUserByVoterId(voterId) {
    const user = await usersCollection.findOne({ voterId });
    if (!user) return undefined;
    return {
      ...user,
      id: user._id.toString()
    };
  }

  async getAllUsers() {
    const users = await usersCollection.find({}).toArray();
    return users.map(user => ({
      ...user,
      id: user._id.toString()
    }));
  }

  async createUser(insertUser) {
    const userData = { ...insertUser, hasVoted: false };
    const result = await usersCollection.insertOne(userData);
    const user = await usersCollection.findOne({ _id: result.insertedId });
    if (!user) throw new Error("Failed to create user");
    return {
      ...user,
      id: user._id.toString()
    };
  }

  async updateUserStatus(id, status) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid user ID");
    }
    const result = await usersCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status: status } },
      { returnDocument: "after" }
    );
    if (!result) {
      throw new Error("User not found");
    }
    const { _id, ...rest } = result;
    return {
      ...rest,
      id: _id.toString(),
    };
  }

  async getAllCandidates() {
    const candidates = await candidatesCollection.find({}).toArray();
    return candidates.map(candidate => ({
      ...candidate,
      id: candidate._id.toString()
    }));
  }

  async createCandidate(candidate) {
    const candidateData = { ...candidate, votes: 0 };
    const result = await candidatesCollection.insertOne(candidateData);
    const newCandidate = await candidatesCollection.findOne({ _id: result.insertedId });
    if (!newCandidate) throw new Error("Failed to create candidate");
    return {
      ...newCandidate,
      id: newCandidate._id.toString()
    };
  }

  async deleteCandidate(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid candidate ID");
    }
    const result = await candidatesCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      throw new Error("Candidate not found");
    }
  }

  async updateCandidate(id, data) {
    if (!ObjectId.isValid(id)) {
      throw new Error("Invalid candidate ID");
    }
    const result = await candidatesCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: data }
    );
    if (result.matchedCount === 0) {
      throw new Error("Candidate not found");
    }
    const updatedCandidate = await candidatesCollection.findOne({ _id: new ObjectId(id) });
    if (!updatedCandidate) {
      throw new Error("Failed to retrieve updated candidate");
    }
    // Ensure clean JSON serialization
    return {
      id: updatedCandidate._id.toString(),
      name: updatedCandidate.name || "",
      party: updatedCandidate.party || "",
      symbol: updatedCandidate.symbol || "",
      partyImage: updatedCandidate.partyImage || "",
      votes: updatedCandidate.votes || 0
    };
  }

  async castVote(userId, candidateId) {
    const session = db.client.startSession();
    try {
      await session.withTransaction(async () => {
        // Insert vote
        await votesCollection.insertOne({
          userId: new ObjectId(userId),
          candidateId: new ObjectId(candidateId)
        }, { session });

        // Update user hasVoted status
        await usersCollection.updateOne(
          { _id: new ObjectId(userId) },
          { $set: { hasVoted: true } },
          { session }
        );

        // Increment candidate votes
        await candidatesCollection.updateOne(
          { _id: new ObjectId(candidateId) },
          { $inc: { votes: 1 } },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }
  }

  async hasUserVoted(userId) {
    const user = await usersCollection.findOne({ _id: new ObjectId(userId) });
    return !!user?.hasVoted;
  }

  async getVoteStats() {
    const candidates = await candidatesCollection.find({}, {
      projection: { name: 1, party: 1, votes: 1, symbol: 1 }
    }).toArray();
    return candidates.map(candidate => {
      const { _id, ...rest } = candidate;
      return { ...rest, id: _id.toString() };
    });
  }

  async resetElection() {
    const session = db.client.startSession();
    try {
      await session.withTransaction(async () => {
        // Clear votes collection
        await votesCollection.deleteMany({}, { session });

        // Reset user hasVoted status
        await usersCollection.updateMany(
          {},
          { $set: { hasVoted: false } },
          { session }
        );

        // Reset candidate votes
        await candidatesCollection.updateMany(
          {},
          { $set: { votes: 0 } },
          { session }
        );
      });
    } finally {
      await session.endSession();
    }
  }
}

export const storage = new DatabaseStorage();
