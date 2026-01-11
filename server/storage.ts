import { db } from "./db";
import { users, candidates, votes, type User, type InsertUser, type Candidate, type InsertCandidate, type Vote } from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByVoterId(voterId: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser & { faceDescriptor: any }): Promise<User>;
  updateUserStatus(id: number, status: string): Promise<User>;
  getAllCandidates(): Promise<Candidate[]>;
  createCandidate(candidate: InsertCandidate): Promise<Candidate>;
  deleteCandidate(id: number): Promise<void>;
  castVote(userId: number, candidateId: number): Promise<void>;
  hasUserVoted(userId: number): Promise<boolean>;
  getVoteStats(): Promise<any[]>;
  resetElection(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByVoterId(voterId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.voterId, voterId));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser & { faceDescriptor: any }): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserStatus(id: number, status: string): Promise<User> {
    const [user] = await db.update(users)
      .set({ status: status as any })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async getAllCandidates(): Promise<Candidate[]> {
    return await db.select().from(candidates);
  }

  async createCandidate(candidate: InsertCandidate): Promise<Candidate> {
    const [newCandidate] = await db.insert(candidates).values(candidate).returning();
    return newCandidate;
  }

  async deleteCandidate(id: number): Promise<void> {
    await db.delete(candidates).where(eq(candidates.id, id));
  }

  async castVote(userId: number, candidateId: number): Promise<void> {
    // Transaction to ensure atomicity
    await db.transaction(async (tx) => {
      await tx.insert(votes).values({ userId, candidateId });
      await tx.update(users).set({ hasVoted: true }).where(eq(users.id, userId));
      
      // Increment candidate votes
      const [candidate] = await tx.select().from(candidates).where(eq(candidates.id, candidateId));
      if (candidate) {
        await tx.update(candidates)
          .set({ votes: (candidate.votes || 0) + 1 })
          .where(eq(candidates.id, candidateId));
      }
    });
  }

  async hasUserVoted(userId: number): Promise<boolean> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return !!user?.hasVoted;
  }

  async getVoteStats(): Promise<any[]> {
    return await db.select({
      name: candidates.name,
      party: candidates.party,
      votes: candidates.votes
    }).from(candidates);
  }

  async resetElection(): Promise<void> {
    await db.transaction(async (tx) => {
      // Clear votes table
      await tx.delete(votes);
      
      // Reset user hasVoted status
      await tx.update(users).set({ hasVoted: false });
      
      // Reset candidate votes
      await tx.update(candidates).set({ votes: 0 });
    });
  }
}

export const storage = new DatabaseStorage();
