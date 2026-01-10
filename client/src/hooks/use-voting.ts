import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertCandidate } from "@shared/schema";

// Candidates Hooks
export function useCandidates() {
  return useQuery({
    queryKey: [api.candidates.list.path],
    queryFn: async () => {
      const res = await fetch(api.candidates.list.path);
      if (!res.ok) throw new Error("Failed to fetch candidates");
      return api.candidates.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertCandidate) => {
      const res = await fetch(api.candidates.create.path, {
        method: api.candidates.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create candidate");
      }
      return api.candidates.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.candidates.list.path] });
    },
  });
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.candidates.delete.path, { id });
      const res = await fetch(url, { method: api.candidates.delete.method });
      if (!res.ok) throw new Error("Failed to delete candidate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.candidates.list.path] });
    },
  });
}

// Voting Hooks
export function useCastVote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { candidateId: number; faceDescriptor: number[] }) => {
      const res = await fetch(api.votes.cast.path, {
        method: api.votes.cast.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to cast vote");
      }
      return api.votes.cast.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] }); // Update hasVoted status
      queryClient.invalidateQueries({ queryKey: [api.votes.stats.path] });
    },
  });
}

export function useVoteStats() {
  return useQuery({
    queryKey: [api.votes.stats.path],
    queryFn: async () => {
      const res = await fetch(api.votes.stats.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.votes.stats.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Real-time updates every 5s
  });
}
