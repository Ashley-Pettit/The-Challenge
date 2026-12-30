import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Flame, Zap, Star, Frown, ExternalLink } from "lucide-react";
import { useEffect, useState, useMemo } from "react";
import { pickPromoType } from "@/components/game/PromoOverlay";
import promoMathsImg from "@/assets/promo-maths.jpg";
import promoWebsitesImg from "@/assets/promo-websites.jpg";
import HallOfFame from "@/components/game/HallOfFame";

interface ChallengeProgressProps {
  winsNeeded: number;
  currentWins: number;
  justWonOrDrew: boolean;
  wasADraw?: boolean;
  onAnimationComplete?: () => void;
  onContinue?: () => void;
  justFailed?: boolean;
  onFailAnimationComplete?: () => void;
  onTryAgain?: () => void;
  onClaimPrize?: () => void;
  onViewReplay?: () => void;
  allMoves?: { index: number; player: "X" | "O" }[];
  playerName?: string;
}

const promos = {
  maths: {
    title: "Well that was fun!",
    subtitle: "Now that we've had some fun, shall we learn some maths?",
    image: promoMathsImg,
    url: "https://spark-maths.ashley-98e.workers.dev",
    buttonText: "Let's Learn! 📚",
  },
  websites: {
    title: "Did you know we make websites?",
    subtitle: "We can add fun games if you like! Message Ashley@digital380.com.au to find out more!",
    image: promoWebsitesImg,
    url: "https://medical-websites.ashley-98e.workers.dev",
    buttonText: "Check It Out! 🌐",
  },
};

let _roundCount = 0;
let _lastShowedRoundPromo = false;

export const resetRoundPromoState = () => {
  _roundCount = 0;
  _lastShowedRoundPromo = false;
};

export const NextRoundPromo = () => {
  const show = useMemo(() => {
    _roundCount++;
    if (_roundCount <= 1 || _lastShowedRoundPromo) {
      _lastShowedRoundPromo = false;
      return false;
    }
    if (Math.random() < 0.05) {
      _lastShowedRoundPromo = true;
      return true;
    }
    _lastShowedRoundPromo = false;
    return false;
  }, []);

  if (!show) return null;

  return (
    <motion.a
      href="https://medical-websites.ashley-98e.workers.dev"
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8 }}
      className="mt-4 block max-w-xs w-full rounded-xl overflow-hidden border border-border bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
    >
      <div className="w-full h-24 overflow-hidden">
        <img src={promoWebsitesImg} alt="We build websites" className="w-full h-full object-cover" />
      </div>
      <div className="p-3 text-center">
        <p className="font-display text-sm text-foreground mb-0.5">Want an app like this?</p>
        <p className="text-xs text-muted-foreground mb-1.5">We build websites & apps — let's chat!</p>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
          Check It Out 🌐 <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </motion.a>
  );
};

const InlinePromo = () => {
  const promoType = useMemo(() => pickPromoType(), []);
  if (!promoType) return null;
  const promo = promos[promoType];

  return (
    <motion.a
      href={promo.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.5 }}
      className="mt-4 block max-w-xs w-full rounded-xl overflow-hidden border border-border bg-card shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all"
    >
      <div className="w-full h-28 overflow-hidden">
        <img src={promo.image} alt={promo.title} className="w-full h-full object-cover" />
      </div>
      <div className="p-3 text-center">
        <p className="font-display text-sm text-foreground mb-1">{promo.title}</p>
        <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{promo.subtitle}</p>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
          {promo.buttonText} <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </motion.a>
  );
};

const tauntMessages: { [key: number]: { title: string; subtitle: string } } = {
  4: {
    title: "NICE! 4 games to the Hall of Fame",
    subtitle: "I bet you can't do it!",
  },
  3: {
    title: "WOW! 3 games to the Hall of Fame",
    subtitle: "You have no chance though...",
  },
  2: {
    title: "OMG! 2 games to the Hall of Fame",
    subtitle: "I'm going to really try now!",
  },
  1: {
    title: "IMPOSSIBLE! Just 1 game left!",
    subtitle: "Wow okay, hrmm...I'm giving this my all now!",
  },
  0: {
    title: "Wait... HOW?!",
    subtitle: "This wasn't supposed to happen!",
  },
};

const ChallengeProgress = ({
  winsNeeded,
  currentWins,
  justWonOrDrew,
  wasADraw,
  onAnimationComplete,
  onContinue,
  justFailed,
  onFailAnimationComplete,
  onTryAgain,
  onClaimPrize,
  onViewReplay,
  playerName,
}: ChallengeProgressProps) => {
  const [showCelebration, setShowCelebration] = useState(false);
  const [showFailure, setShowFailure] = useState(false);
  const remaining = winsNeeded - currentWins;
  const message = tauntMessages[remaining] || tauntMessages[4];

  useEffect(() => {
    if (justWonOrDrew && currentWins > 0) {
      setShowCelebration(true);
    }
  }, [justWonOrDrew, currentWins]);

  useEffect(() => {
    if (justFailed) {
      setShowFailure(true);
    }
  }, [justFailed]);

  const handleContinue = () => {
    setShowCelebration(false);
    onAnimationComplete?.();
    onContinue?.();
  };

  return (
    <div className="w-full max-w-md mx-auto mt-6">
      {/* Prize indicator */}
      <motion.div
        animate={justWonOrDrew ? { scale: [1, 1.05, 1] } : {}}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center justify-center gap-1 p-3 rounded-xl bg-secondary/50 border border-warning/30 mb-4"
      >
        <div className="flex items-center justify-center gap-2">
          <Trophy className="w-5 h-5 text-warning" />
          <span className="font-display text-xl text-warning">
            {remaining} game{remaining !== 1 ? "s" : ""} to the Hall of Fame!
          </span>
          <Trophy className="w-5 h-5 text-warning" />
        </div>
        <span className="text-xs text-muted-foreground">
          Win or draw to advance — a loss ends your streak
        </span>
      </motion.div>

      {/* Progress bar */}
      <div className="relative">
        <div className="flex justify-between mb-2">
          <span className="text-sm text-muted-foreground">Progress</span>
          <span className="text-sm font-bold text-warning">
            {currentWins} / {winsNeeded}
          </span>
        </div>
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(currentWins / winsNeeded) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{
              background: "linear-gradient(90deg, hsl(38 92% 50%), hsl(38 92% 60%))",
              boxShadow: "0 0 10px hsl(38 92% 50% / 0.5)",
            }}
          />
        </div>
      </div>

      {/* Celebration overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-center px-8"
            >
              {/* Floating icons */}
              <div className="relative mb-6">
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0, y: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0, 1.5, 0],
                      y: -100,
                      x: Math.sin(i * 45 * (Math.PI / 180)) * 80,
                    }}
                    transition={{
                      duration: 1.5,
                      delay: i * 0.1,
                      ease: "easeOut",
                    }}
                    className="absolute left-1/2 top-1/2"
                    style={{ color: i % 2 === 0 ? "hsl(45 93% 47%)" : "hsl(263 70% 58%)" }}
                  >
                    {i % 3 === 0 ? (
                      <Star className="w-6 h-6" />
                    ) : i % 3 === 1 ? (
                      <Flame className="w-6 h-6" />
                    ) : (
                      <Zap className="w-6 h-6" />
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Big emoji */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                className="text-7xl sm:text-8xl mb-4"
              >
                {wasADraw ? "🤝" : "🎉"}
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="font-display text-3xl sm:text-5xl text-success mb-2"
              >
                {wasADraw ? "NICE DRAW!" : "YOU WON!"}
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-xl sm:text-2xl text-foreground mb-2"
              >
                {remaining === 0 ? (
                  <span className="text-warning">🏆 YOU DID IT! 🏆</span>
                ) : (
                  <>
                    <span className="text-warning font-bold">{remaining}</span> more game{remaining !== 1 ? "s" : ""} to
                    go!
                  </>
                )}
              </motion.p>

              {remaining === 0 ? (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  <HallOfFame
                    initialName={playerName || ""}
                    onComplete={() => onClaimPrize?.()}
                  />
                </motion.div>
              ) : (
                <>
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg text-muted-foreground italic mb-6"
                  >
                    {message.subtitle}
                  </motion.p>

                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    className="flex items-center justify-center gap-3 mb-6"
                  >
                    <Trophy className="w-8 h-8 text-warning" />
                    <span className="font-display text-4xl text-success">HALL OF FAME</span>
                  </motion.div>

                  <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6, type: "spring", bounce: 0.5 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleContinue}
                    className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                    style={{ boxShadow: "var(--shadow-glow)" }}
                  >
                    Next Round! 🎯
                  </motion.button>
                  <NextRoundPromo />
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Failure overlay */}
      <AnimatePresence>
        {showFailure && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-center px-8"
            >
              {/* Sad face animation */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="mb-8"
              >
                <Frown className="w-32 h-32 sm:w-40 sm:h-40 mx-auto text-destructive" strokeWidth={1.5} />
              </motion.div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="font-display text-4xl sm:text-5xl text-destructive mb-4"
              >
                OH NO!
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-xl sm:text-2xl text-muted-foreground mb-2"
              >
                You lost your streak!
              </motion.p>

              <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                The Hall of Fame slips away... for now :(
              </motion.p>

              <div className="flex flex-col items-center gap-3" style={{ marginTop: "3px" }}>
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1, type: "spring", bounce: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowFailure(false);
                    onFailAnimationComplete?.();
                    onTryAgain?.();
                  }}
                  className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                  style={{ boxShadow: "var(--shadow-glow)" }}
                >
                  Try Again? 🎲
                </motion.button>

                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.2, type: "spring", bounce: 0.5 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setShowFailure(false);
                    onViewReplay?.();
                  }}
                  className="px-6 py-3 rounded-xl border border-border text-foreground font-semibold text-base hover:bg-secondary/50 transition-all"
                >
                  View Replay 📹
                </motion.button>

                {/* Inline promo */}
                <InlinePromo />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChallengeProgress;
