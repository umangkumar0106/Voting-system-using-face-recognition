import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Simple Euclidean distance for face matching (naive approach for MVP)
// A threshold of 0.6 is common in face-api.js, but depends on the descriptor format
// Face descriptors are usually 128-float arrays.
function getEuclideanDistance(descriptor1: number[], descriptor2: number[]): number {
  if (descriptor1.length !== descriptor2.length) return 1.0; // Error
  const sum = descriptor1
    .map((val, i) => Math.pow(val - descriptor2[i], 2))
    .reduce((a, b) => a + b, 0);
  return Math.sqrt(sum);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
    // Auth Middleware
  const isAuthenticated = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      if (req.user.status === 'blocked') {
        req.logout(() => {});
        return res.status(403).json({ message: "Account blocked" });
      }
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated() && req.user.role === 'admin') return next();
    res.status(403).json({ message: "Admin access required" });
  };

  // Passport Setup
  app.use(session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === "production" }
  }));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(new LocalStrategy({
    usernameField: 'voterId',
  }, async (voterId, password, done) => {
    try {
      const user = await storage.getUserByVoterId(voterId);
      if (!user) return done(null, false, { message: "Incorrect Voter ID" });
      const isValid = await comparePasswords(password, user.password);
      if (!isValid) return done(null, false, { message: "Incorrect password" });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByVoterId(input.voterId);
      if (existingUser) return res.status(400).json({ message: "Voter ID already exists" });

      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({
        ...input,
        password: hashedPassword,
        status: "active",
        faceDescriptor: input.faceDescriptor || [], // Ensure we store it if provided
      });
      
      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed after register" });
        return res.status(201).json(user);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.status(200).send();
    });
  });

  app.get(api.auth.me.path, isAuthenticated, (req, res) => {
    res.json(req.user);
  });

  // Admin Routes
  app.get(api.admin.users.list.path, isAdmin, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.patch(api.admin.users.updateStatus.path, isAdmin, async (req, res) => {
    try {
      const { status } = api.admin.users.updateStatus.input.parse(req.body);
      const user = await storage.updateUserStatus(Number(req.params.id), status);
      res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid status" });
    }
  });

  app.post(api.admin.election.reset.path, isAdmin, async (req, res) => {
    await storage.resetElection();
    res.json({ message: "Election reset successfully" });
  });

  // Candidate Routes
  app.get(api.candidates.list.path, isAuthenticated, async (req, res) => {
    const candidates = await storage.getAllCandidates();
    res.json(candidates);
  });

  app.post(api.candidates.create.path, isAdmin, async (req, res) => {
    try {
      const input = api.candidates.create.input.parse(req.body);
      const candidate = await storage.createCandidate(input);
      res.status(201).json(candidate);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.delete(api.candidates.delete.path, isAdmin, async (req, res) => {
    await storage.deleteCandidate(Number(req.params.id));
    res.status(200).send();
  });

  // Vote Routes
  app.post(api.votes.cast.path, isAuthenticated, async (req, res) => {
    const user = req.user as any;
    
    if (user.hasVoted) {
      return res.status(400).json({ message: "You have already voted" });
    }

    try {
      const { candidateId, faceDescriptor } = req.body;
      
      // Face Verification Logic
      // 1. Check if user has a stored face descriptor
      if (!user.faceDescriptor || !Array.isArray(user.faceDescriptor) || user.faceDescriptor.length === 0) {
        return res.status(400).json({ message: "No face data registered for this user" });
      }

      // 2. Compare incoming descriptor with stored one
      const distance = getEuclideanDistance(user.faceDescriptor, faceDescriptor);
      
      // Threshold typically 0.6 or lower for match
      if (distance > 0.6) {
        return res.status(403).json({ message: "Face verification failed. Not a match." });
      }

      await storage.castVote(user.id, candidateId);
      res.status(200).json({ message: "Vote cast successfully" });
    } catch (err) {
      res.status(500).json({ message: "Voting failed" });
    }
  });

  app.get(api.votes.stats.path, isAdmin, async (req, res) => {
    const stats = await storage.getVoteStats();
    res.json(stats);
  });

  // Seed Candidates
  const existingCandidates = await storage.getAllCandidates();
  if (existingCandidates.length === 0) {
    console.log("Seeding candidates...");
    await storage.createCandidate({ name: "Alice Johnson", party: "Democratic Party", symbol: "🦅" });
    await storage.createCandidate({ name: "Bob Smith", party: "Republican Party", symbol: "🐘" });
    await storage.createCandidate({ name: "Charlie Brown", party: "Independent", symbol: "🌳" });
  }

  const existingAdmin = await storage.getUserByVoterId("admin");
  if (!existingAdmin) {
    console.log("Seeding admin user...");
    const hashedPassword = await hashPassword("admin123");
    await storage.createUser({
      voterId: "admin",
      password: hashedPassword,
      name: "Administrator",
      email: "admin@voting.com",
      role: "admin",
      status: "active",
      faceDescriptor: []
    });
  }

  return httpServer;
}
