// API route definitions and schemas for the Face-Voting-System
// Defines endpoints for authentication, candidates, votes, and admin functions
import { z } from "zod";
import { insertUserSchema, insertCandidateSchema } from "./schema.js";

export const api = {
  auth: {
    register: {
      method: "POST" ,
      path: "/api/auth/register",
      input: insertUserSchema.extend({
        faceDescriptor: z.array(z.number()).optional(), // Expect array of numbers for descriptor
      }),
      responses: {
        201: z.object({ user: z.any(), token: z.string() }),
        400: z.object({ message: z.string() }),
      },
    },
    login: {
      method: "POST" ,
      path: "/api/auth/login",
      input: z.object({
        voterId: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.object({ user: z.any(), token: z.string() }),
        401: z.object({ message: z.string() }),
      },
    },
    logout: {
      method: "POST" ,
      path: "/api/auth/logout",
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: "GET" ,
      path: "/api/user",
      responses: {
        200: z.any(),
        401: z.void(),
      },
    },
  },
  admin: {
    users: {
      list: {
        method: "GET" ,
        path: "/api/admin/users",
        responses: {
          200: z.array(z.any()),
          403: z.object({ message: z.string() }),
        },
      },
      updateStatus: {
        method: "PATCH" ,
        path: "/api/admin/users/:id/status",
        input: z.object({
          status: z.enum(["active", "blocked"]),
        }),
        responses: {
          200: z.any(),
          403: z.object({ message: z.string() }),
        },
      },
    },
    election: {
      reset: {
        method: "POST" ,
        path: "/api/admin/election/reset",
        responses: {
          200: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
        },
      },
    },
  },
  candidates: {
    list: {
      method: "GET" ,
      path: "/api/candidates",
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: "POST" ,
      path: "/api/candidates",
      input: insertCandidateSchema,
      responses: {
        201: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
    update: {
      method: "PATCH" ,
      path: "/api/candidates/:id",
      input: insertCandidateSchema,
      responses: {
        200: z.any(),
        403: z.object({ message: z.string() }),
      },
    },
    delete: {
      method: "DELETE" ,
      path: "/api/candidates/:id",
      responses: {
        200: z.void(),
        403: z.object({ message: z.string() }),
      },
    },
  },
  votes: {
    cast: {
      method: "POST" ,
      path: "/api/votes",
      input: z.object({
        candidateId: z.string().min(1),
        faceDescriptor: z.array(z.number()), // Verify face before voting
      }),
      responses: {
        200: z.object({ message: z.string() }),
        400: z.object({ message: z.string() }),
        403: z.object({ message: z.string() }),
      },
    },
    stats: {
      method: "GET" ,
      path: "/api/votes/stats",
      responses: {
        200: z.array(z.object({
          id: z.string(),
          name: z.string(),
          votes: z.number(),
          party: z.string(),
          symbol: z.string(),
        })),
      },
    },
  },
};

// Helper for URL building
export function buildUrl(path, params) {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
