import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  voterId: text("voter_id").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("user"), // 'admin' | 'user'
  status: text("status").notNull().default("active"), // 'active' | 'blocked'
  faceDescriptor: jsonb("face_descriptor"), // Store face embedding as JSON array
  hasVoted: boolean("has_voted").default(false),
});

export const candidates = pgTable("candidates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  party: text("party").notNull(),
  symbol: text("symbol").notNull(), // Could be an emoji or image URL
  votes: integer("votes").default(0),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  candidateId: integer("candidate_id").notNull(),
});

// Zod Schemas
export const insertUserSchema = createInsertSchema(users).omit({ 
  id: true, 
  hasVoted: true 
});

export const insertCandidateSchema = createInsertSchema(candidates).omit({ 
  id: true, 
  votes: true 
});

export const insertVoteSchema = createInsertSchema(votes).omit({ 
  id: true 
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Candidate = typeof candidates.$inferSelect;
export type InsertCandidate = z.infer<typeof insertCandidateSchema>;
export type Vote = typeof votes.$inferSelect;
