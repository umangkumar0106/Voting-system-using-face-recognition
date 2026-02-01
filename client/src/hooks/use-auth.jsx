// Authentication hooks for login, registration, logout, and user data fetching
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes.js";
import { insertUserSchema } from "@shared/schema.js";
import { useLocation } from "wouter";

// Helper function to handle successful authentication
function handleAuthSuccess(queryClient, { user, token }) {
  if (token && typeof token === 'string' && token.trim()) {
    localStorage.setItem('token', token);
  }
  queryClient.setQueryData([api.auth.me.path], user);
}

export function useUser() {
  return useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      if (!token) return null;
      const res = await fetch(api.auth.me.path, {
        headers: { "Authorization": `Bearer ${token}` },
      });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch user");
      return api.auth.me.responses[200].parse(await res.json());
    },
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data) => {
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Login failed");
      }
      return api.auth.login.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      handleAuthSuccess(queryClient, data);
      if (data.user.role === 'admin') {
        setLocation("/admin");
      } else {
        setLocation("/dashboard");
      }
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data) => {
      // Validate with schema on client before sending if possible, but schema is on backend
      const res = await fetch(api.auth.register.path, {
        method: api.auth.register.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Registration failed");
      }
      return api.auth.register.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      handleAuthSuccess(queryClient, data);
      setLocation("/dashboard");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async () => {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(api.auth.logout.path, {
        method: api.auth.logout.method,
        headers,
      });
      if (!res.ok) {
        throw new Error("Logout failed");
      }
    },
    onSettled: () => {
      localStorage.removeItem('token');
      queryClient.setQueryData([api.auth.me.path], null);
      setLocation("/");
    },
  });
}
