import { motion } from "framer-motion";
import { Trophy, Sparkles } from "lucide-react";

interface ChallengeCardProps {
  onAccept: () => void;
}

const ChallengeCard = ({ onAccept }: ChallengeCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.2 }}
      className="w-full max-w-md mx-auto mb-4 sm:mb-8"
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="relative overflow-hidden rounded-2xl p-[2px]"
        style={{
          background: "linear-gradient(135deg, hsl(45 93% 47%), hsl(320 70% 55%), hsl(263 70% 58%))",
        }}
      >
        {/* Animated shine effect */}
        <motion.div
          className="absolute inset-0 opacity-50"
          style={{
            background: "linear-gradient(90deg, transparent, white, transparent)",
          }}
          animate={{
            x: ["-100%", "200%"],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatDelay: 3,
          }}
        />

        <div className="relative bg-card rounded-2xl p-4 sm:p-6">
          {/* Trophy icon with glow */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.3 }}
            className="w-14 h-14 sm:w-20 sm:h-20 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, hsl(45 93% 47%), hsl(35 93% 47%))",
              boxShadow: "0 0 40px hsl(45 93% 47% / 0.5)",
            }}
          >
            <Trophy className="w-7 h-7 sm:w-10 sm:h-10 text-primary-foreground" />
          </motion.div>

          {/* Title */}
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="font-display text-2xl sm:text-4xl text-center mb-2 text-warning tracking-wider"
          >
            THE CHALLENGE
          </motion.h3>

          {/* Prize amount */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-1.5 sm:gap-2 mb-3 sm:mb-4"
          >
            <span className="font-display text-3xl sm:text-4xl text-success tracking-wide">HALL OF FAME</span>
          </motion.div>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center text-muted-foreground mb-3 sm:mb-4 leading-relaxed text-sm sm:text-base"
          >
            Win or draw <span className="text-foreground font-bold">5 games in a row</span> and your name goes in the{" "}
            <span className="text-success font-bold">Hall of Fame. Guaranteed.</span>
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-center text-xs sm:text-sm text-muted-foreground/70 mb-1"
          >
            No catches. Honest.
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75 }}
            className="text-center text-[10px] sm:text-xs text-muted-foreground/50 mb-4 sm:mb-6"
          >
            Bragging rights only, no cash prize
          </motion.p>

          {/* Accept button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAccept}
            className="w-full flex items-center justify-center gap-2 px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg text-primary-foreground transition-all"
            style={{
              background: "linear-gradient(135deg, hsl(45 93% 47%), hsl(35 93% 47%))",
              boxShadow: "0 0 30px hsl(45 93% 47% / 0.4)",
            }}
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            ACCEPT CHALLENGE
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChallengeCard;
