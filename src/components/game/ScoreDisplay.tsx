import { motion } from "framer-motion";
import { Trophy, User, Bot } from "lucide-react";

interface ScoreDisplayProps {
  playerName: string;
  playerScore: number;
  computerScore: number;
  isHumanVsHuman: boolean;
}

const ScoreDisplay = ({ playerName, playerScore, computerScore, isHumanVsHuman }: ScoreDisplayProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-center gap-6 sm:gap-12 mb-6"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-game-x/20 flex items-center justify-center">
          <User className="w-5 h-5 text-game-x" />
        </div>
        <div className="text-left">
          <p className="text-sm text-muted-foreground">{playerName}</p>
          <p className="font-display text-2xl text-game-x">{playerScore}</p>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <Trophy className="w-6 h-6 text-warning mb-1" />
        <span className="text-xs text-muted-foreground uppercase tracking-wider">Score</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm text-muted-foreground">{isHumanVsHuman ? "Player 2" : "Computer"}</p>
          <p className="font-display text-2xl text-game-o">{computerScore}</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-game-o/20 flex items-center justify-center">
          {isHumanVsHuman ? (
            <User className="w-5 h-5 text-game-o" />
          ) : (
            <Bot className="w-5 h-5 text-game-o" />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ScoreDisplay;
