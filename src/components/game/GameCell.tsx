import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GameCellProps {
  value: "X" | "O" | null;
  onClick: () => void;
  isWinningCell?: boolean;
  disabled?: boolean;
}

const GameCell = ({ value, onClick, isWinningCell, disabled }: GameCellProps) => {
  return (
    <motion.button
      whileHover={!disabled && !value ? { scale: 1.05 } : {}}
      whileTap={!disabled && !value ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled || !!value}
      className={cn(
        "w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-xl",
        "bg-game-cell border-2 border-border",
        "flex items-center justify-center",
        "transition-all duration-200",
        "font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl",
        !disabled && !value && "hover:bg-game-cell-hover hover:border-primary/50 cursor-pointer",
        disabled && "cursor-not-allowed opacity-70",
        isWinningCell && "animate-winning-cell border-destructive bg-destructive/20"
      )}
    >
      {value && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={isWinningCell 
            ? { scale: [1, 1.1, 1], opacity: 1 } 
            : { scale: 1, opacity: 1 }
          }
          transition={isWinningCell 
            ? { scale: { repeat: Infinity, duration: 1 }, duration: 0.15 }
            : { duration: 0.15 }
          }
          className={cn(
            "text-foreground",
            isWinningCell && "text-destructive drop-shadow-[0_0_20px_hsl(0_72%_51%)] drop-shadow-[0_0_40px_hsl(0_72%_51%)]"
          )}
        >
          {value}
        </motion.span>
      )}
    </motion.button>
  );
};

export default GameCell;
