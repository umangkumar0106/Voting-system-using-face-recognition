import { useState } from "react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { useCandidates, useCastVote } from "@/hooks/use-voting";
import { CandidateCard } from "@/components/CandidateCard";
import { FaceCapture } from "@/components/FaceCapture";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, Vote as VoteIcon, CheckCircle, AlertOctagon } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useUser();
  const { data: candidates, isLoading: candidatesLoading } = useCandidates();
  const { mutate: castVote, isPending: votePending, isSuccess: voteSuccess, error: voteError } = useCastVote();
  const { mutate: logout } = useLogout();
  const [, setLocation] = useLocation();

  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);

  if (userLoading || candidatesLoading) {
    return (
      <div className="min-h-screen p-8 bg-background">
        <div className="max-w-7xl mx-auto space-y-8">
           <Skeleton className="h-12 w-48 rounded-lg" />
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {[1,2,3].map(i => <Skeleton key={i} className="h-96 rounded-2xl" />)}
           </div>
        </div>
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleVoteClick = (id: number) => {
    setSelectedCandidate(id);
    setShowVerifyModal(true);
  };

  const handleFaceVerify = (descriptor: number[]) => {
    if (selectedCandidate) {
      castVote({ candidateId: selectedCandidate, faceDescriptor: descriptor });
    }
  };

  // Close modal on success after delay
  if (voteSuccess && showVerifyModal) {
    setTimeout(() => setShowVerifyModal(false), 2000);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-primary/10 rounded-lg">
               <VoteIcon className="w-6 h-6 text-primary" />
             </div>
             <span className="font-bold text-lg font-display hidden sm:block">SecureVote Dashboard</span>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
           <h1 className="text-4xl font-extrabold font-display mb-4">Cast Your Vote</h1>
           {user.hasVoted ? (
             <div className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 px-6 py-4 rounded-xl inline-flex items-center gap-3 border border-green-200 dark:border-green-800">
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {candidates?.map((candidate) => (
            <CandidateCard 
              key={candidate.id} 
              candidate={candidate} 
              onVote={handleVoteClick}
              disabled={!!user.hasVoted}
            />
          ))}
          {candidates?.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground bg-muted/20 rounded-2xl border-2 border-dashed border-muted">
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
               <div className="flex flex-col items-center justify-center py-8 text-center space-y-4 animate-in fade-in zoom-in duration-300">
                 <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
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
                   <div className="mt-4 p-3 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2 text-sm font-medium">
                     <AlertOctagon className="w-4 h-4 flex-shrink-0" />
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
