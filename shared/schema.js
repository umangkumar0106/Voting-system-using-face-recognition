import { z } from "zod";

// MongoDB Collection Schemas
export const userSchema = z.object({
  _id: z.any().optional(),
  voterId: z.string(),
  email: z.string().email(),
  password: z.string(),
  name: z.string(),
  role: z.enum(["admin", "user"]).default("user"),
  status: z.enum(["active", "blocked"]).default("active"),
  faceDescriptor: z.array(z.number()).optional(), // Store face embedding as number array
  hasVoted: z.boolean().default(false),
});

export const candidateSchema = z.object({
  _id: z.any().optional(),
  name: z.string(),
  party: z.string(),
  symbol: z.string(), // Could be an emoji or image URL
  partyImage: z.string().optional(), // Party logo/image URL
  votes: z.number().default(0),
});

export const voteSchema = z.object({
  _id: z.any().optional(),
  userId: z.string().min(1), // Reference to user _id
  candidateId: z.string().min(1), // Reference to candidate _id
});

// Zod Schemas for insertion
export const insertUserSchema = userSchema.omit({
  _id: true,
  hasVoted: true
});

export const insertCandidateSchema = candidateSchema.omit({
  _id: true,
  votes: true
});

export const insertVoteSchema = voteSchema.omit({
  _id: true
});
