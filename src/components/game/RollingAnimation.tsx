import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from "lucide-react";

interface RollingAnimationProps {
  playerName: string;
  onComplete: (startsFirst: boolean) => void;
}

const diceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

const RollingAnimation = ({ playerName, onComplete }: RollingAnimationProps) => {
  const [currentDice, setCurrentDice] = useState(0);
  const [phase, setPhase] = useState<"rolling" | "result">("rolling");
  const [startsFirst, setStartsFirst] = useState(false);

  useEffect(() => {
    const rollInterval = setInterval(() => {
      setCurrentDice((prev) => (prev + 1) % 6);
    }, 100);

    const resultTimeout = setTimeout(() => {
      clearInterval(rollInterval);
      const playerStarts = Math.random() > 0.5;
      setStartsFirst(playerStarts);
      setPhase("result");

      setTimeout(() => {
        onComplete(playerStarts);
      }, 2000);
    }, 2000);

    return () => {
      clearInterval(rollInterval);
      clearTimeout(resultTimeout);
    };
  }, [onComplete]);

  const DiceIcon = diceIcons[currentDice];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center px-4"
    >
      <AnimatePresence mode="wait">
        {phase === "rolling" ? (
          <motion.div
            key="rolling"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
              className="w-24 h-24 mx-auto mb-6 text-primary"
            >
              <DiceIcon className="w-full h-full" />
            </motion.div>
            <p className="font-display text-3xl sm:text-4xl text-foreground mb-2">
              Rolling the Dice...
            </p>
            <p className="text-muted-foreground">
              Deciding who goes first
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
              className="text-6xl mb-6"
            >
              {startsFirst ? "🎯" : "🤖"}
            </motion.div>
            <p className="font-display text-3xl sm:text-4xl text-foreground mb-2">
              {startsFirst ? (playerName.trim() ? `${playerName} you get to play first!` : "You get to play first!") : "The AI Gets to Play First This Time"}
            </p>
            <p className="text-muted-foreground">
              Get ready...
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default RollingAnimation;
