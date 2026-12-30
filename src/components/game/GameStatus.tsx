import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface GameStatusProps {
  message: string;
  subMessage?: string;
  isWinner?: boolean;
  isDraw?: boolean;
  currentPlayer?: "X" | "O";
}

const GameStatus = ({ message, subMessage, isWinner, isDraw, currentPlayer }: GameStatusProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center mb-4"
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={message}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={cn(
            "font-display text-2xl sm:text-3xl tracking-wide",
            isWinner && "text-success",
            isDraw && "text-warning",
            !isWinner && !isDraw && "text-foreground"
          )}
        >
          {message}
          {currentPlayer && !isWinner && !isDraw && (
            <span className={cn(
              "ml-2",
              currentPlayer === "X" ? "text-game-x" : "text-game-o"
            )}>
              ({currentPlayer})
            </span>
          )}
        </motion.p>
      </AnimatePresence>
      {subMessage && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground mt-1"
        >
          {subMessage}
        </motion.p>
      )}
    </motion.div>
  );
};

export default GameStatus;
