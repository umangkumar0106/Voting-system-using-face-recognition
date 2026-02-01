import { createServer } from "http";
import { storage } from "./storage.js";
import { api } from "../shared/routes.js";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied, stored) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = await scryptAsync(supplied, salt, 64);
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Simple Euclidean distance for face matching
function getEuclideanDistance(descriptor1, descriptor2) {
  if (descriptor1.length !== descriptor2.length) return 1.0; // Error
  const sum = descriptor1
    .map((val, i) => Math.pow(val - descriptor2[i], 2))
    .reduce((a, b) => a + b, 0);
  return Math.sqrt(sum);
}

export async function registerRoutes(
  httpServer,
  app,
  authLimiter
) {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error(
      "FATAL ERROR: JWT_SECRET is not defined. Please add it to your .env file."
    );
    process.exit(1);
  }

  const authenticateToken = (
    req,
    res,
    next
  ) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Access token required" });

    jwt.verify(token, jwtSecret, (err, user) => {
      if (err) return res.status(403).json({ message: "Invalid token" });
      req.user = user;
      next();
    });
  };

  const isAuthenticated = (
    req,
    res,
    next
  ) => {
    authenticateToken(req, res, async () => {
      try {
        if (!req.user) return res.status(401).json({ message: "Authentication failed" });
        const freshUser = await storage.getUser(req.user.id);
        if (!freshUser) return res.status(401).json({ message: "User not found" });
        if (freshUser.status === "blocked") {
          return res.status(403).json({ message: "Account blocked" });
        }
        req.user = freshUser;
        next();
      } catch (err) {
        next(err);
      }
    });
  };

  const isAdmin = (
    req,
    res,
    next
  ) => {
    authenticateToken(req, res, () => {
      if (!req.user) return res.status(401).json({ message: "Authentication failed" });
      if (req.user.status === "blocked") {
        return res.status(403).json({ message: "Account is blocked" });
      }
      if (req.user.role === "admin") return next();
      res.status(403).json({ message: "Admin access required" });
    });
  };

  app.post(api.auth.register.path, authLimiter, async (req, res) => {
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

      const token = jwt.sign(
        { id: user.id, voterId: user.voterId, role: user.role, status: user.status },
        jwtSecret,
        { expiresIn: '1h' }
      );
      const { password: _, ...userResponse } = user;
      res.status(201).json({ user: userResponse, token });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const { voterId, password } = input;
      const user = await storage.getUserByVoterId(voterId);
      if (!user) return res.status(400).json({ message: "Incorrect Voter ID" });
      const isValid = await comparePasswords(password, user.password);
      if (!isValid) return res.status(400).json({ message: "Incorrect password" });

      const token = jwt.sign(
        { id: user.id, voterId: user.voterId, role: user.role, status: user.status },
        jwtSecret,
        { expiresIn: '1h' }
      );
      const { password: _, ...userResponse } = user;
      res.status(200).json({ user: userResponse, token });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    res.status(200).send();
  });

  app.get(api.auth.me.path, isAuthenticated, async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const user = await storage.getUser(req.user.id);
      if (!user) return res.status(404).json({ message: "User not found" });
      const { password, ...userResponse } = user;
      res.json(userResponse);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin Routes
  app.get(api.admin.users.list.path, isAdmin, async (req, res) => {
    const users = await storage.getAllUsers();
    res.json(users);
  });

  app.patch(api.admin.users.updateStatus.path, isAdmin, async (req, res) => {
    try {
      const { status } = api.admin.users.updateStatus.input.parse(req.body);
      const user = await storage.updateUserStatus(req.params.id, status);
      const { password, ...userResponse } = user;
      res.json(userResponse);
    } catch (err) {
      res.status(400).json({ message: "Invalid status" });
    }
  });

  app.post(api.admin.election.reset.path, isAdmin, async (req, res) => {
    await storage.resetElection();
    res.json({ message: "Election reset successfully" });
  });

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

  app.patch(api.candidates.update.path, isAdmin, async (req, res) => {
    try {
      const input = api.candidates.update.input.parse(req.body);
      const candidate = await storage.updateCandidate(req.params.id, input);
      if (!candidate) {
        return res.status(404).json({ message: "Candidate not found" });
      }
      res.status(200).json(candidate);
    } catch (err) {
      console.error("Update candidate error:", err);
      res.status(400).json({ message: err.message || "Failed to update candidate" });
    }
  });

  app.delete(api.candidates.delete.path, isAdmin, async (req, res) => {
    await storage.deleteCandidate(req.params.id);
    res.status(200).send();
  });

  app.post(api.votes.cast.path, isAuthenticated, async (req, res) => {
    const tokenUser = req.user;
    if (!tokenUser) {
      return res.status(401).json({ message: "Authentication failed" });
    }

    const user = await storage.getUser(tokenUser.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.hasVoted) {
      return res.status(400).json({ message: "You have already voted" });
    }

    try {
      const { candidateId, faceDescriptor } = api.votes.cast.input.parse(req.body);

      if (!user.faceDescriptor || !Array.isArray(user.faceDescriptor) || user.faceDescriptor.length === 0) {
        return res.status(400).json({ message: "No face data registered for this user" });
      }

      const distance = getEuclideanDistance(user.faceDescriptor, faceDescriptor);

      if (distance > 0.6) {
        return res.status(403).json({ message: "Face verification failed. Not a match." });
      }

      await storage.castVote(user.id, candidateId);
      res.status(200).json({ message: "Vote cast successfully" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Voting failed" });
    }
  });

  app.get(api.votes.stats.path, async (req, res) => {
    const stats = await storage.getVoteStats();
    res.json(stats);
  });

  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development"
    });
  });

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
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    if (adminPassword === "admin123" && process.env.NODE_ENV === "production") {
      console.warn("WARNING: Using default admin password in production! Set ADMIN_PASSWORD environment variable.");
    }
    const hashedPassword = await hashPassword(adminPassword);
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
