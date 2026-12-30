import { motion } from "framer-motion";
import { RotateCcw, UserCog, Info, Trophy, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface GameHeaderProps {
  onRestart: () => void;
  onSwitchPlayers: () => void;
  onShowScore: () => void;
  isCheaterMode?: boolean;
  isChallenge?: boolean;
  onActivateEasterEgg?: () => void;
}

const GameHeader = ({ onRestart, onSwitchPlayers, onShowScore, isCheaterMode, isChallenge, onActivateEasterEgg }: GameHeaderProps) => {
  const [dollarFlash, setDollarFlash] = useState(false);

  const navItems = [
    { label: "Restart", icon: RotateCcw, onClick: onRestart },
    { label: "Switch", icon: UserCog, onClick: onSwitchPlayers },
    { label: "Score", icon: Trophy, onClick: onShowScore },
  ];

  const handleDollarClick = () => {
    if (onActivateEasterEgg && !dollarFlash) {
      onActivateEasterEgg();
      setDollarFlash(true);
      setTimeout(() => setDollarFlash(false), 200);
    }
  };

  return (
    <motion.header
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 px-4 py-3 backdrop-blur-md bg-background/80 border-b border-border/50"
    >
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-2"
        >
          <span className="font-display text-2xl sm:text-3xl text-foreground tracking-wider">
            {isChallenge ? (
              <span className="flex items-center gap-2">
                <span className="text-warning">THE CHALLENGE</span>
                <motion.span
                  onClick={handleDollarClick}
                  className="cursor-pointer"
                  animate={dollarFlash ? { color: ["hsl(45, 93%, 47%)", "hsl(142, 71%, 45%)"] } : {}}
                  transition={{ duration: 0.2 }}
                >
                  <DollarSign
                    className={cn(
                      "w-5 h-5 transition-colors duration-200",
                      dollarFlash ? "text-warning" : "text-success"
                    )}
                  />
                </motion.span>
              </span>
            ) : (
              "TicTacToe"
            )}
          </span>
          {isCheaterMode && !isChallenge && (
            <motion.span
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              className="text-xl"
              title="Cheater Mode Active!"
            >
              😈
            </motion.span>
          )}
        </motion.div>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item, index) => (
            <motion.button
              key={item.label}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * (index + 1) }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={item.onClick}
              className={cn(
                "flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 rounded-lg",
                "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
                "transition-colors text-sm"
              )}
            >
              <item.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{item.label}</span>
            </motion.button>
          ))}
          <motion.a
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            href="https://github.com/Ashley-Pettit/The-Challenge"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors text-sm"
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">About</span>
          </motion.a>
        </nav>
      </div>
    </motion.header>
  );
};

export default GameHeader;
