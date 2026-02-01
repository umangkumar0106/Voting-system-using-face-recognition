// Dashboard component for the voting system
// Displays user information, candidate list, and handles voting process
import { useState, useEffect } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useCandidates, useCastVote } from "@/hooks/use-voting";
import { CandidateCard } from "@/components/CandidateCard";
import { FaceCapture } from "@/components/FaceCapture";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, Vote as VoteIcon, CheckCircle, AlertOctagon, Loader2, ShieldCheck } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  // Fetch user data and authentication status
  const { data: user, isLoading: userLoading } = useUser();
  // Fetch list of candidates
  const { data: candidates, isLoading: candidatesLoading } = useCandidates();
  // Handle vote casting with loading, success, and error states
  const { mutate: castVote, isPending: votePending, isSuccess: voteSuccess, error: voteError } = useCastVote();
  // Handle user logout
  const { mutate: logout } = useLogout();
  // Navigation hook from wouter
  const [, setLocation] = useLocation();

  // State for selected candidate during voting
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  // State to control verification modal visibility
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  // Close modal on success after delay
  useEffect(() => {
    if (voteSuccess && showVerifyModal) {
      const timer = setTimeout(() => {
        setShowVerifyModal(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [voteSuccess, showVerifyModal]);

  if (userLoading || candidatesLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-8 bg-background">
         <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleVoteClick = (id) => {
    setSelectedCandidate(id);
    setShowVerifyModal(true);
  };

  const handleFaceVerify = (descriptor) => {
    if (selectedCandidate) {
      castVote({ candidateId: selectedCandidate, faceDescriptor: descriptor });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header section with app branding and user info */}
      <header className="sticky top-0 z-10 border-b bg-card/50 backdrop-blur">
        <div className="flex items-center justify-between h-16 px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg bg-primary/10">
               <ShieldCheck className="w-6 h-6 text-primary" />
             </div>
             <span className="hidden text-lg font-bold font-display sm:block">SecureVote Dashboard</span>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden text-right sm:block">
               <p className="text-sm font-medium">{user.name}</p>
               <p className="text-xs text-muted-foreground">Voter ID: {user.voterId}</p>
             </div>
             <Button variant="outline" size="sm" onClick={() => logout()} className="gap-2">
               <LogOut className="w-4 h-4" />
               Sign Out
             </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 py-12 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto mb-12 text-center">
           <h1 className="mb-4 text-4xl font-extrabold font-display">Cast Your Vote</h1>
           {user.hasVoted ? (
             <div className="inline-flex items-center gap-3 px-6 py-4 text-green-800 bg-green-100 border border-green-200 dark:bg-green-900/30 dark:text-green-300 rounded-xl dark:border-green-800">
               <CheckCircle className="w-6 h-6" />
               <div className="text-left">
                 <p className="font-bold">You have already voted</p>
                 <p className="text-sm opacity-90">Thank you for participating in the election.</p>
               </div>
             </div>
           ) : (
             <p className="text-lg text-muted-foreground">
               Review the candidates below. When you're ready, click 'Vote Now'. 
               You will be asked to verify your identity via face scan.
             </p>
           )}
        </div>

        {/* Grid layout for candidate cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 auto-rows-fr">
          {candidates?.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              onVote={handleVoteClick}
              disabled={!!user.hasVoted}
            />
          ))}
          {candidates?.length === 0 && (
            // Message when no candidates are available
            <div className="py-20 text-center border-2 border-dashed col-span-full text-muted-foreground bg-muted/20 rounded-2xl border-muted">
              No candidates found for this election.
            </div>
          )}
        </div>
      </main>

      {/* Verification Modal */}
      <Dialog open={showVerifyModal} onOpenChange={(open) => {
        if (!votePending && !voteSuccess) setShowVerifyModal(open);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Identity</DialogTitle>
            <DialogDescription>
              Please scan your face to confirm your vote. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
             {voteSuccess ? (
               <div className="flex flex-col items-center justify-center py-8 space-y-4 text-center duration-300 animate-in fade-in zoom-in">
                 <div className="flex items-center justify-center w-20 h-20 bg-green-100 rounded-full dark:bg-green-900/30">
                   <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
                 </div>
                 <h3 className="text-xl font-bold text-green-600">Vote Cast Successfully!</h3>
                 <p className="text-muted-foreground">Redirecting you back to dashboard...</p>
               </div>
             ) : (
               <>
                 <FaceCapture 
                   onCapture={handleFaceVerify} 
                   isProcessing={votePending}
                   label="Verify & Vote"
                 />
                 {voteError && (
                   <div className="flex items-center gap-2 p-3 mt-4 text-sm font-medium rounded-lg bg-destructive/10 text-destructive">
                     <AlertOctagon className="flex-shrink-0 w-4 h-4" />
                     {voteError.message}
                   </div>
                 )}
               </>
             )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
