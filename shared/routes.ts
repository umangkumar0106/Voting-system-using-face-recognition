import { z } from "zod";
import { insertUserSchema, insertCandidateSchema, users, candidates } from "./schema";

export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/auth/register",
      input: insertUserSchema.extend({
        faceDescriptor: z.array(z.number()).optional(), // Expect array of numbers for descriptor
      }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login",
      input: z.object({
        voterId: z.string(),
        password: z.string(),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.object({ message: z.string() }),
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout",
      responses: {
        200: z.void(),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/user",
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.void(),
      },
    },
  },
  admin: {
    users: {
      list: {
        method: "GET" as const,
        path: "/api/admin/users",
        responses: {
          200: z.array(z.custom<typeof users.$inferSelect>()),
          403: z.object({ message: z.string() }),
        },
      },
      updateStatus: {
        method: "PATCH" as const,
        path: "/api/admin/users/:id/status",
        input: z.object({
          status: z.enum(["active", "blocked"]),
        }),
        responses: {
          200: z.custom<typeof users.$inferSelect>(),
          403: z.object({ message: z.string() }),
        },
      },
    },
    election: {
      reset: {
        method: "POST" as const,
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
      method: "GET" as const,
      path: "/api/candidates",
      responses: {
        200: z.array(z.custom<typeof candidates.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/candidates",
      input: insertCandidateSchema,
      responses: {
        201: z.custom<typeof candidates.$inferSelect>(),
        403: z.object({ message: z.string() }),
      },
    },
    delete: {
      method: "DELETE" as const,
      path: "/api/candidates/:id",
      responses: {
        200: z.void(),
        403: z.object({ message: z.string() }),
      },
    },
  },
  votes: {
    cast: {
      method: "POST" as const,
      path: "/api/votes",
      input: z.object({
        candidateId: z.number(),
        faceDescriptor: z.array(z.number()), // Verify face before voting
      }),
      responses: {
        200: z.object({ message: z.string() }),
        400: z.object({ message: z.string() }),
        403: z.object({ message: z.string() }),
      },
    },
    stats: {
      method: "GET" as const,
      path: "/api/votes/stats",
      responses: {
        200: z.array(z.object({
          name: z.string(),
          votes: z.number(),
          party: z.string(),
        })),
      },
    },
  },
};

// Helper for URL building
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  return url;
}
