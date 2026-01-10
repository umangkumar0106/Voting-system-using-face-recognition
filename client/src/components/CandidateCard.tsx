import { type Candidate } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { CheckCircle2, User } from "lucide-react";

interface CandidateCardProps {
  candidate: Candidate;
  onVote: (id: number) => void;
  disabled?: boolean;
}

export function CandidateCard({ candidate, onVote, disabled }: CandidateCardProps) {
  return (
    <div className="group relative">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
      <Card className="relative h-full border-0 bg-card shadow-xl flex flex-col overflow-hidden">
        <div className="h-48 bg-muted/30 flex items-center justify-center overflow-hidden relative group-hover:bg-muted/50 transition-colors">
          {candidate.symbol ? (
            <img 
              src={candidate.symbol} 
              alt={candidate.party} 
              className="w-32 h-32 object-contain drop-shadow-lg transition-transform duration-500 group-hover:scale-110" 
            />
          ) : (
            <User className="w-24 h-24 text-muted-foreground/40" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <span className="text-white font-medium">{candidate.party}</span>
          </div>
        </div>
        
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-xl font-bold font-display leading-tight">{candidate.name}</h3>
              <p className="text-sm text-primary font-medium mt-1">{candidate.party}</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2">
            Vote for a better future with {candidate.name}. Representing the values of {candidate.party}.
          </p>
        </CardContent>

        <CardFooter className="pt-2">
          <Button 
            onClick={() => onVote(candidate.id)} 
            disabled={disabled}
            className="w-full gap-2 h-11 text-base font-semibold bg-gradient-to-r from-primary to-primary/80 hover:from-primary hover:to-primary shadow-lg shadow-primary/20"
          >
            {disabled ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Voted
              </>
            ) : (
              "Vote Now"
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
