import { useState } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useCandidates, useCreateCandidate, useDeleteCandidate, useUpdateCandidate, useVoteStats, useResetElection } from "@/hooks/use-voting";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Loader2, Plus, Trash2, LogOut, LayoutDashboard, UserPlus, Users, AlertTriangle, Edit2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCandidateSchema } from "@shared/schema";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

export default function Admin() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: candidates } = useCandidates();
  const { data: stats } = useVoteStats();
  const { mutate: createCandidate, isPending: isCreating } = useCreateCandidate();
  const { mutate: updateCandidate, isPending: isUpdating } = useUpdateCandidate();
  const { mutate: deleteCandidate, isPending: isDeleting } = useDeleteCandidate();
  const { mutate: resetElection, isPending: isResetting } = useResetElection();
  const { mutate: logout } = useLogout();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [candidateToEdit, setCandidateToEdit] = useState(null);

  // Form setup
  const form = useForm({
    resolver: zodResolver(insertCandidateSchema),
    defaultValues: { name: "", party: "", symbol: "", partyImage: "" }
  });

  const editForm = useForm({
    resolver: zodResolver(insertCandidateSchema),
    defaultValues: { name: "", party: "", symbol: "", partyImage: "" }
  });

  if (userLoading) return <div className="flex items-center justify-center h-screen"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>;
  
  if (!user || user.role !== 'admin') {
    setLocation("/");
    return null;
  }

  const onSubmit = (data) => {
    createCandidate(data, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  const onEditSubmit = (data) => {
    if (candidateToEdit) {
      updateCandidate({ id: candidateToEdit.id, data }, {
        onSuccess: () => {
          setIsEditDialogOpen(false);
          editForm.reset();
          setCandidateToEdit(null);
          toast({
            title: "Success",
            description: "Candidate updated successfully!",
          });
        },
        onError: (error) => {
          toast({
            title: "Error",
            description: error.message || "Failed to update candidate",
            variant: "destructive",
          });
        }
      });
    }
  };

  const handleEditCandidate = (candidate) => {
    setCandidateToEdit(candidate);
    editForm.reset({
      name: candidate.name,
      party: candidate.party,
      symbol: candidate.symbol,
      partyImage: candidate.partyImage || ""
    });
    setIsEditDialogOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Sidebar */}
      <aside className="flex-col hidden w-64 border-r bg-card md:flex">
        <div className="p-6 border-b">
           <h1 className="flex items-center gap-2 text-xl font-bold font-display">
             <LayoutDashboard className="w-6 h-6 text-primary" />
             Admin Panel
           </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Button variant="ghost" className="justify-start w-full gap-3 font-medium bg-secondary/50">
             <LayoutDashboard className="w-4 h-4" />
             Overview
          </Button>
          <Button variant="ghost" className="justify-start w-full gap-3 text-muted-foreground hover:text-foreground">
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
      <main className="flex-1 p-4 overflow-y-auto md:p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <div className="flex items-center justify-between mb-6 md:hidden">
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
                 <div className="flex items-center justify-center h-full text-muted-foreground">No votes cast yet</div>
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
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="pt-4 space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Candidate Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="party"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Party Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Political Party" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="symbol"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Symbol (Emoji or URL)</FormLabel>
                          <FormControl>
                            <Input placeholder="🦅 or https://..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="partyImage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Party Image URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com/party-logo.png" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isCreating}>
                      {isCreating ? "Adding..." : "Confirm Candidate"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Candidate</DialogTitle>
                  <DialogDescription>Update candidate information.</DialogDescription>
                </DialogHeader>
                <Form {...editForm}>
                  <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="pt-4 space-y-4">
                    <FormField
                      control={editForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Candidate Name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="party"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Party Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Political Party" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="symbol"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Symbol (Emoji or URL)</FormLabel>
                          <FormControl>
                            <Input placeholder="🦅 or https://..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="partyImage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Party Image URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://example.com/party-logo.png" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isUpdating}>
                      {isUpdating ? "Updating..." : "Update Candidate"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {candidates?.map(candidate => (
              <Card key={candidate.id} className="transition-all duration-300 group hover:border-primary/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-lg font-bold">{candidate.name}</CardTitle>
                  {candidate.symbol ? (
                    candidate.symbol.startsWith('http') ? (
                      <img src={candidate.symbol} alt="symbol" className="object-contain w-8 h-8" />
                    ) : (
                      <span className="text-2xl">{candidate.symbol}</span>
                    )
                  ) : (
                    <UserPlus className="w-8 h-8 text-muted-foreground/30" />
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-medium text-muted-foreground">{candidate.party}</p>
                </CardContent>
                <CardFooter className="flex items-center justify-between pt-4 gap-2">
                   <span className="text-2xl font-bold">{candidate.votes || 0} <span className="text-sm font-normal text-muted-foreground">votes</span></span>
                   <div className="flex gap-2">
                     <Button
                       variant="ghost"
                       size="icon"
                       className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                       onClick={() => handleEditCandidate(candidate)}
                       disabled={isUpdating && candidateToEdit?.id === candidate.id}
                     >
                       {isUpdating && candidateToEdit?.id === candidate.id ? (
                         <Loader2 className="w-4 h-4 animate-spin" />
                       ) : (
                         <Edit2 className="w-4 h-4" />
                       )}
                     </Button>
                     <Button
                       variant="ghost"
                       size="icon"
                       className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                       onClick={() => setCandidateToDelete(candidate)}
                       disabled={isDeleting && candidateToDelete?.id === candidate.id}
                     >
                       {isDeleting && candidateToDelete?.id === candidate.id ? (
                         <Loader2 className="w-4 h-4 animate-spin" />
                       ) : (
                         <Trash2 className="w-4 h-4" />
                       )}
                     </Button>
                   </div>
                </CardFooter>
              </Card>
            ))}
          </div>

          {/* Danger Zone */}
          <Card className="border-destructive/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle />
                Danger Zone
              </CardTitle>
              <CardDescription>
                These actions are irreversible. Please proceed with caution.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-start gap-4 p-4 border rounded-lg sm:flex-row sm:items-center sm:justify-between border-destructive/20 bg-destructive/5">
                <div>
                  <h3 className="font-semibold">Reset Election Data</h3>
                  <p className="text-sm text-muted-foreground">
                    This will reset all vote counts to zero and allow all users to vote again.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  onClick={() => setIsResetDialogOpen(true)}
                  disabled={isResetting}
                  className="w-full sm:w-auto"
                >
                  Reset Election
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Reset Confirmation Dialog */}
          <AlertDialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will reset all votes to 0 and mark all voters as "not voted".
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className={buttonVariants({ variant: "destructive" })}
                  disabled={isResetting}
                  onClick={() => {
                    resetElection(undefined, {
                      onSuccess: () => {
                        setIsResetDialogOpen(false);
                        toast({ title: "Success", description: "The election has been reset." });
                      },
                      onError: (error) => toast({ variant: "destructive", title: "Error", description: error.message }),
                    });
                  }}
                >
                  {isResetting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Yes, reset election
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {/* Delete Confirmation Dialog */}
          <AlertDialog open={!!candidateToDelete} onOpenChange={(isOpen) => !isOpen && setCandidateToDelete(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the candidate "{candidateToDelete?.name}" and remove all their associated votes.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className={buttonVariants({ variant: "destructive" })}
                  disabled={isDeleting}
                  onClick={() => {
                    if (candidateToDelete?.id) {
                      deleteCandidate(candidateToDelete.id, { onSuccess: () => setCandidateToDelete(null) });
                    }
                  }}
                >
                  {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Delete Candidate
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </main>
    </div>
  );
}
