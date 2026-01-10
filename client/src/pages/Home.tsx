import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Fingerprint, Lock, ShieldCheck } from "lucide-react";

const loginSchema = z.object({
  voterId: z.string().min(1, "Voter ID is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Home() {
  const { mutate: login, isPending, error } = useLogin();
  
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { voterId: "", password: "" },
  });

  const onSubmit = (data: LoginForm) => {
    login(data);
  };

  return (
    <div className="min-h-screen w-full flex bg-gradient-to-br from-background via-blue-50/50 to-primary/5 dark:from-background dark:via-background dark:to-primary/10">
      {/* Left side - Hero */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-16 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1540910419868-474947cebacb?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10"></div>
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-primary/10 rounded-xl backdrop-blur-sm">
              <ShieldCheck className="w-10 h-10 text-primary" />
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground font-display">SecureVote</span>
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground mb-6 font-display leading-tight">
            Democracy in <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Your Hands</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            A secure, face-verified voting platform ensuring every vote counts. 
            Experience the future of fair elections with biometric authentication.
          </p>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/60 dark:bg-black/40 backdrop-blur-md rounded-lg border shadow-sm">
              <Fingerprint className="text-primary w-5 h-5" />
              <span className="font-medium text-sm">Biometric Security</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/60 dark:bg-black/40 backdrop-blur-md rounded-lg border shadow-sm">
              <Lock className="text-primary w-5 h-5" />
              <span className="font-medium text-sm">Encrypted Data</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md space-y-8">
          <Card className="border-0 shadow-2xl bg-card/50 backdrop-blur-xl ring-1 ring-border/50">
            <CardHeader className="space-y-1 pb-6">
              <CardTitle className="text-2xl font-bold text-center">Welcome Back</CardTitle>
              <CardDescription className="text-center">
                Enter your Voter ID to access the polling booth
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {error && (
                    <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm font-medium flex items-center gap-2">
                      <Lock className="w-4 h-4" />
                      {error.message}
                    </div>
                  )}
                  
                  <FormField
                    control={form.control}
                    name="voterId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Voter ID</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter your unique ID" className="h-11 bg-background/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" className="h-11 bg-background/50" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full h-11 text-base shadow-lg shadow-primary/20" 
                    disabled={isPending}
                  >
                    {isPending ? "Authenticating..." : "Sign In"}
                  </Button>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 pt-2">
              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or</span>
                </div>
              </div>
              <div className="text-center text-sm">
                First time voter?{" "}
                <Link href="/register" className="font-semibold text-primary hover:underline underline-offset-4">
                  Register for an ID
                </Link>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
