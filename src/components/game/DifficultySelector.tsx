import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Users, Smile, Meh, Skull, HelpCircle, User, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import ChallengeCard from "./ChallengeCard";
import HallOfFameList from "./HallOfFameList";

export type Difficulty = "human" | "easy" | "intermediate" | "hard" | "cheater" | "challenge";

interface DifficultyOption {
  id: Difficulty;
  label: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
  description: string;
}

const difficulties: DifficultyOption[] = [
  {
    id: "human",
    label: "Human vs Human",
    icon: <Users className="w-5 h-5" />,
    colorClass: "text-primary",
    bgClass: "bg-primary hover:bg-primary/90",
    description: "Play with a friend",
  },
  {
    id: "easy",
    label: "Easy",
    icon: <Smile className="w-5 h-5" />,
    colorClass: "text-success",
    bgClass: "bg-success hover:bg-success/90",
    description: "Just warming up",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    icon: <Meh className="w-5 h-5" />,
    colorClass: "text-warning",
    bgClass: "bg-warning hover:bg-warning/90",
    description: "Getting serious",
  },
  {
    id: "hard",
    label: "Hard",
    icon: <Skull className="w-5 h-5" />,
    colorClass: "text-destructive",
    bgClass: "bg-destructive hover:bg-destructive/90",
    description: "Good luck!",
  },
];

interface DifficultySelectorProps {
  onSelect: (difficulty: Difficulty) => void;
  playerName: string;
  onNameChange: (name: string) => void;
}

const DifficultySelector = ({ onSelect, playerName, onNameChange }: DifficultySelectorProps) => {
  const [showRegular, setShowRegular] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-lg mx-auto px-3 sm:px-4 relative"
    >
      {/* Hall of Fame - positioned to the right on desktop, below challenge on mobile */}
      <div className="md:absolute md:left-full md:top-0 md:ml-6 md:w-56 lg:w-64 mb-4 md:mb-0">
        <HallOfFameList />
      </div>

      {/* The Challenge - centered */}
      <ChallengeCard onAccept={() => onSelect("challenge")} />

      <div className="max-w-lg mx-auto">
      {/* Name Input - Above the divider */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
        className="mb-4 sm:mb-6"
      >
        <div className="relative max-w-xs mx-auto">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
          <input
            type="text"
            value={playerName}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Your name (optional)"
            maxLength={20}
            className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all text-center text-sm sm:text-base"
          />
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex justify-center mt-6 mb-2"
      >
        <button
          onClick={() => setShowRegular((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>or play a regular game</span>
          <ChevronDown
            className={cn("w-3.5 h-3.5 transition-transform", showRegular && "rotate-180")}
          />
        </button>
      </motion.div>

      <AnimatePresence initial={false}>
        {showRegular && (
          <motion.div
            key="regular"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pt-4">
              <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4">
                {difficulties.map((diff) => (
                  <motion.button
                    key={diff.id}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelect(diff.id)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1.5 sm:gap-2 p-3 sm:p-4 rounded-xl",
                      "text-primary-foreground font-semibold",
                      "transition-all duration-200",
                      "shadow-md hover:shadow-lg",
                      diff.bgClass
                    )}
                  >
                    {diff.icon}
                    <span className="text-xs sm:text-sm md:text-base">{diff.label}</span>
                  </motion.button>
                ))}
              </div>

              <div className="flex justify-center mb-4">
                <motion.button
                  whileHover={{ scale: 1.1, rotate: [0, -10, 10, 0] }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onSelect("cheater")}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                >
                  <HelpCircle className="w-5 h-5" />
                  <span className="text-sm">???</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      </div>

    </motion.div>
  );
};

export default DifficultySelector;
