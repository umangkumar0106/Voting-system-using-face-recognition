// CandidateCard component displays individual candidate information and voting button
// Renamed to .jsx to support JavaScript syntax
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { CheckCircle2, User } from "lucide-react";

export function CandidateCard({ candidate, onVote, disabled }) {
  // Ensure consistent rendering by checking for valid candidate data
  if (!candidate || !candidate.id) {
    return null;
  }

  return (
    <div className="relative w-full h-full m-4 group" key={candidate.id}>
      {/* Gradient Glow Effect */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-500"></div>
      
      <Card className="relative flex flex-col w-full h-full overflow-hidden border-0 shadow-xl bg-gradient-to-b from-card to-card/95">
        {/* Image Section - Top */}
        <div className="relative flex items-center justify-center flex-shrink-0 w-full overflow-hidden transition-all duration-300 h-60 bg-gradient-to-b from-primary/5 to-primary/10 group-hover:brightness-110" style={{
          backgroundImage: `linear-gradient(135deg,
            rgba(255, 153, 0, 0.15) 0%,
            rgba(255, 153, 0, 0.08) 25%,
            rgba(255, 255, 255, 0.05) 33%,
            rgba(255, 255, 255, 0.05) 66%,
            rgba(51, 153, 51, 0.08) 75%,
            rgba(51, 153, 51, 0.15) 100%)`
        }}>
          {candidate.partyImage ? (
            <img
              src={candidate.partyImage}
              alt={candidate.party}
              className="absolute inset-0 object-contain w-48 h-48 m-auto transition-transform duration-500 drop-shadow-lg group-hover:scale-125"
            />
          ) : candidate.symbol ? ( 
            candidate.symbol.startsWith('http') ? (
              <img
                src={candidate.symbol}
                alt={candidate.party}
                className="absolute inset-0 object-contain m-auto transition-transform duration-500 w-44 h-44 drop-shadow-lg group-hover:scale-125"
              />
            ) : (
              <span className="transition-transform duration-500 text-9xl drop-shadow-lg group-hover:scale-125">{candidate.symbol}</span>
            )
          ) : (
            <User className="w-32 h-32 transition-transform duration-500 text-muted-foreground/30 group-hover:scale-125" />
          )}
          
          {/* Party Name Overlay */}
          <div className="absolute inset-0 flex items-end p-4 transition-opacity duration-300 opacity-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent group-hover:opacity-100">
            <span className="text-lg font-bold text-white">{candidate.party}</span>
          </div>
        </div>
        
        {/* Divider between image and content */}
        <div className="w-full h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20"></div>

        {/* Header Section - Candidate Details */}
        <CardHeader className="w-full px-5 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-2xl font-bold leading-tight truncate font-display text-foreground">
                {candidate.name}
              </h3>
              <p className="mt-2 text-sm font-semibold truncate text-primary/90">
                {candidate.party}
              </p>
            </div>
            
            {/* Symbol Badge */}
            {candidate.symbol && (
              <div className="flex items-center justify-center flex-shrink-0 transition-colors border rounded-lg w-14 h-14 border-primary/30 bg-primary/15 hover:bg-primary/20">
                {candidate.symbol.startsWith('http') ? (
                  <img
                    src={candidate.symbol}
                    alt="symbol"
                    className="object-contain w-10 h-10"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <span className="text-2xl leading-none">{candidate.symbol}</span>
                )}
              </div>
            )}
          </div>
        </CardHeader>

        {/* Description Section */}
        <CardContent className="flex-grow w-full px-5 py-2">
          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
            Vote for a better future with {candidate.name}. Representing the values and vision of {candidate.party}.
          </p>
        </CardContent>

        {/* Vote Button - Footer */}
        <CardFooter className="w-full px-5 pt-4 pb-4 mt-auto">
          <Button
            onClick={() => candidate.id && onVote(candidate.id)}
            disabled={disabled || !candidate.id}
            className={`w-full gap-2 text-base font-semibold shadow-lg h-12 transition-all duration-300 ${
              disabled
                ? 'bg-green-500/80 hover:bg-green-500 text-white'
                : 'bg-gradient-to-r from-primary to-primary/90 hover:from-primary hover:to-primary text-white hover:shadow-xl'
            }`}
          >
            {disabled ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Already Voted</span>
              </>
            ) : (
              <span>Vote Now</span>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
