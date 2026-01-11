import { useState } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useCandidates, useCreateCandidate, useDeleteCandidate, useVoteStats } from "@/hooks/use-voting";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Loader2, Plus, Trash2, LogOut, LayoutDashboard, UserPlus, Users } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCandidateSchema } from "@shared/schema";
import { z } from "zod";

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

export default function Admin() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: candidates } = useCandidates();
  const { data: stats } = useVoteStats();
  const { mutate: createCandidate, isPending: isCreating } = useCreateCandidate();
  const { mutate: deleteCandidate } = useDeleteCandidate();
  const { mutate: logout } = useLogout();
  const [, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form setup
  const form = useForm<z.infer<typeof insertCandidateSchema>>({
    resolver: zodResolver(insertCandidateSchema),
    defaultValues: { name: "", party: "", symbol: "" }
  });

  if (userLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin w-8 h-8 text-primary"/></div>;
  
  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const onSubmit = (data: z.infer<typeof insertCandidateSchema>) => {
    createCandidate(data, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  return (
    <div className="min-h-screen bg-muted/20 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r hidden md:flex flex-col">
        <div className="p-6 border-b">
           <h1 className="text-xl font-bold font-display flex items-center gap-2">
             <LayoutDashboard className="w-6 h-6 text-primary" />
             Admin Panel
           </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 bg-secondary/50 font-medium">
             <LayoutDashboard className="w-4 h-4" />
             Overview
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground">
             <Users className="w-4 h-4" />
             Voters (Soon)
          </Button>
        </nav>
        <div className="p-4 border-t">
          <Button variant="outline" className="w-full gap-2" onClick={() => logout()}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <div className="flex justify-between items-center md:hidden mb-6">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <Button size="icon" variant="ghost" onClick={() => logout()}><LogOut className="w-5 h-5"/></Button>
          </div>

          {/* Stats Chart */}
          <Card className="shadow-lg border-border/60">
            <CardHeader>
              <CardTitle>Live Election Results</CardTitle>
              <CardDescription>Real-time vote counting and analytics</CardDescription>
            </CardHeader>
            <CardContent className="h-[400px]">
              {stats && stats.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} />
                    <YAxis tick={{fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--muted)/0.3)'}}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Bar dataKey="votes" radius={[4, 4, 0, 0]}>
                      {stats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                 <div className="h-full flex items-center justify-center text-muted-foreground">No votes cast yet</div>
              )}
            </CardContent>
          </Card>

          {/* Candidates Management */}
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold font-display">Manage Candidates</h2>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2 shadow-lg shadow-primary/20">
                  <Plus className="w-4 h-4" />
                  Add Candidate
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Register New Candidate</DialogTitle>
                  <DialogDescription>Add a candidate to the ballot.</DialogDescription>
                </DialogHeader>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Full Name</Label>
                    <Input {...form.register('name')} placeholder="Candidate Name" />
                    {form.formState.errors.name && <p className="text-destructive text-sm">{form.formState.errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Party Name</Label>
                    <Input {...form.register('party')} placeholder="Political Party" />
                    {form.formState.errors.party && <p className="text-destructive text-sm">{form.formState.errors.party.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Symbol URL (Optional)</Label>
                    <Input {...form.register('symbol')} placeholder="https://..." />
                  </div>
                  <Button type="submit" className="w-full" disabled={isCreating}>
                    {isCreating ? "Adding..." : "Confirm Candidate"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {candidates?.map(candidate => (
              <Card key={candidate.id} className="group hover:border-primary/50 transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-bold">{candidate.name}</CardTitle>
                  {candidate.symbol ? (
                     <img src={candidate.symbol} alt="symbol" className="w-8 h-8 object-contain" />
                  ) : (
                    <UserPlus className="w-8 h-8 text-muted-foreground/30" />
                  )}
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-medium text-muted-foreground mb-4">{candidate.party}</div>
                  <div className="flex justify-between items-center mt-4">
                     <span className="text-2xl font-bold">{candidate.votes || 0} <span className="text-sm font-normal text-muted-foreground">votes</span></span>
                     <Button 
                       variant="ghost" 
                       size="icon" 
                       className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                       onClick={() => deleteCandidate(candidate.id)}
                     >
                       <Trash2 className="w-4 h-4" />
                     </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
