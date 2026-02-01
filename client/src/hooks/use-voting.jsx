// Renamed to .jsx to support JavaScript syntax
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes.js";

// Candidates Hooks
export function useCandidates() {
  return useQuery({
    queryKey: [api.candidates.list.path],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(api.candidates.list.path, {
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to fetch candidates");
      return api.candidates.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const token = localStorage.getItem('token');
      const res = await fetch(api.candidates.create.path, {
        method: api.candidates.create.method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        },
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
    mutationFn: async (id) => {
      const token = localStorage.getItem('token');
      const url = buildUrl(api.candidates.delete.path, { id });
      const res = await fetch(url, {
        method: api.candidates.delete.method,
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to delete candidate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.candidates.list.path] });
    },
  });
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const token = localStorage.getItem('token');
      const url = buildUrl(api.candidates.update.path, { id });
      const res = await fetch(url, {
        method: api.candidates.update.method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        try {
          const errorData = await res.json();
          throw new Error(errorData.message || "Failed to update candidate");
        } catch (e) {
          throw new Error("Failed to update candidate");
        }
      }
      
      try {
        const responseData = await res.json();
        return responseData;
      } catch (e) {
        console.error("Parse error:", e);
        throw new Error("Failed to parse server response");
      }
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
    mutationFn: async (data) => {
      const token = localStorage.getItem('token');
      const res = await fetch(api.votes.cast.path, {
        method: api.votes.cast.method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        },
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
      const token = localStorage.getItem('token');
      const res = await fetch(api.votes.stats.path, {
        headers: token ? { "Authorization": `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.votes.stats.responses[200].parse(await res.json());
    },
    refetchInterval: 5000, // Real-time updates every 5s
  });
}

// Admin Hooks
export function useResetElection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(api.admin.election.reset.path, {
        method: api.admin.election.reset.method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {}),
        },
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to reset election");
      }
      return api.admin.election.reset.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.votes.stats.path] });
      queryClient.invalidateQueries({ queryKey: [api.candidates.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
    },
  });
}
