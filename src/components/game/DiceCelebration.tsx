import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6 } from "lucide-react";

const diceIcons = [Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

interface BouncingDie {
  id: number;
  DieIcon: typeof Dice1;
  x: number;
  y: number;
  rotation: number;
  dx: number;
  dy: number;
  size: number;
}

interface DiceCelebrationProps {
  onComplete: () => void;
}

const DiceCelebration = ({ onComplete }: DiceCelebrationProps) => {
  const [dice, setDice] = useState<BouncingDie[]>([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Create 20 dice with random positions and velocities
    const initialDice: BouncingDie[] = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      DieIcon: diceIcons[Math.floor(Math.random() * 6)],
      x: Math.random() * (window.innerWidth - 60),
      y: Math.random() * (window.innerHeight - 60),
      rotation: Math.random() * 360,
      dx: (Math.random() - 0.5) * 12,
      dy: (Math.random() - 0.5) * 12,
      size: 30 + Math.random() * 40,
    }));
    setDice(initialDice);

    // Animate bouncing
    const interval = setInterval(() => {
      setDice((prev) =>
        prev.map((die) => {
          let newX = die.x + die.dx;
          let newY = die.y + die.dy;
          let newDx = die.dx;
          let newDy = die.dy;
          const newRotation = die.rotation + die.dx * 2;

          // Bounce off walls
          if (newX <= 0 || newX >= window.innerWidth - die.size) {
            newDx = -newDx;
            newX = Math.max(0, Math.min(newX, window.innerWidth - die.size));
          }
          if (newY <= 0 || newY >= window.innerHeight - die.size) {
            newDy = -newDy;
            newY = Math.max(0, Math.min(newY, window.innerHeight - die.size));
          }

          // Randomly change dice face
          const newIcon = Math.random() < 0.05 ? diceIcons[Math.floor(Math.random() * 6)] : die.DieIcon;

          return { ...die, x: newX, y: newY, dx: newDx, dy: newDy, rotation: newRotation, DieIcon: newIcon };
        })
      );
    }, 1000 / 60);

    // End after 5 seconds
    const timeout = setTimeout(() => {
      clearInterval(interval);
      setVisible(false);
      setTimeout(onComplete, 500);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          className="fixed inset-0 z-[70] bg-background/80 backdrop-blur-sm"
        >
          {dice.map((die) => (
            <div
              key={die.id}
              className="absolute text-primary"
              style={{
                left: die.x,
                top: die.y,
                transform: `rotate(${die.rotation}deg)`,
                width: die.size,
                height: die.size,
              }}
            >
              <die.DieIcon className="w-full h-full" />
            </div>
          ))}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <motion.p
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="font-display text-4xl sm:text-6xl text-warning drop-shadow-lg"
            >
              🎉 CONGRATULATIONS! 🎉
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DiceCelebration;
