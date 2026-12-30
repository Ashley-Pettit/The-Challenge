import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";
import DifficultySelector, { type Difficulty } from "@/components/game/DifficultySelector";
import RollingAnimation from "@/components/game/RollingAnimation";
import GameBoard from "@/components/game/GameBoard";
import GameHeader from "@/components/game/GameHeader";
import GameStatus from "@/components/game/GameStatus";
import ScoreDisplay from "@/components/game/ScoreDisplay";
import FloatingParticles from "@/components/game/FloatingParticles";
import ChallengeProgress, { NextRoundPromo } from "@/components/game/ChallengeProgress";
import DiceCelebration from "@/components/game/DiceCelebration";
import FakeReplay from "@/components/game/FakeReplay";
import { useGameLogic } from "@/hooks/useGameLogic";

type GamePhase = "difficulty" | "rolling" | "playing" | "score";

const CHALLENGE_WINS_NEEDED = 5;

const Index = () => {
  const [phase, setPhase] = useState<GamePhase>("difficulty");
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [playerName, setPlayerName] = useState(() => sessionStorage.getItem("playerName") || "");
  const [playerStartsFirst, setPlayerStartsFirst] = useState(true);
  const [scores, setScores] = useState({ player: 0, computer: 0 });
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showWinAnimation, setShowWinAnimation] = useState(false);
  
  // Challenge mode state
  const [challengeWins, setChallengeWins] = useState(0);
  const [showChallengeAnimation, setShowChallengeAnimation] = useState(false);
  const [showChallengeFailed, setShowChallengeFailed] = useState(false);
  const [showDiceCelebration, setShowDiceCelebration] = useState(false);
  const [showFakeReplay, setShowFakeReplay] = useState(false);
  const playerMovesRef = useRef<number[]>([]);
  const allMovesRef = useRef<{ index: number; player: "X" | "O" }[]>([]);
  const prevBoardRef = useRef<(string | null)[]>(Array(9).fill(null));

  // For challenge mode, use cheater AI internally
  const actualDifficulty = difficulty === "challenge" ? "cheater" : difficulty;
  const isChallenge = difficulty === "challenge";

  // Pass challenge round (currentWins + 1) to control cheating behavior
  const challengeRound = challengeWins + 1;

  const {
    board,
    isPlayerTurn,
    gameOver,
    winner,
    winningLine,
    makeMove,
    resetGame,
    isDraw,
    activateEasterEgg,
    deactivateEasterEgg,
  } = useGameLogic(actualDifficulty as Exclude<Difficulty, "challenge">, playerStartsFirst, isChallenge ? challengeRound : 1);

  const handleNameChange = (name: string) => {
    setPlayerName(name);
    sessionStorage.setItem("playerName", name);
  };

  const handleDifficultySelect = (diff: Difficulty) => {
    setDifficulty(diff);
    // Reset challenge wins when selecting challenge mode
    if (diff === "challenge") {
      setChallengeWins(0);
    }
    if (diff === "human") {
      setPlayerStartsFirst(true);
      setPhase("playing");
    } else {
      setPhase("rolling");
    }
  };

  const handleRollingComplete = useCallback((startsFirst: boolean) => {
    setPlayerStartsFirst(startsFirst);
    resetGame(startsFirst);
    setPhase("playing");
  }, [resetGame]);

  const handleRestart = () => {
    doRestart();
  };

  const doRestart = () => {
    setScores({ player: 0, computer: 0 });
    setChallengeWins(0);
    deactivateEasterEgg();
    setPhase("difficulty");
  };

  const handleSwitchPlayers = () => {
    setPhase("rolling");
  };

  const handleNextRound = () => {
    if (winner === "X") {
      setScores((prev) => ({ ...prev, player: prev.player + 1 }));
    } else if (winner === "O") {
      setScores((prev) => ({ ...prev, computer: prev.computer + 1 }));
    }

    // After a win in non-challenge mode, show win animation then go home
    if (winner === "X" && !isChallenge) {
      setShowWinAnimation(true);
      return;
    }
    
    const nextStarter = !playerStartsFirst;
    setPlayerStartsFirst(nextStarter);
    resetGame(nextStarter, true);
  };

  // Track AI moves by diffing board state
  useEffect(() => {
    if (!isChallenge) return;
    const prev = prevBoardRef.current;
    for (let i = 0; i < 9; i++) {
      if (prev[i] === null && board[i] === "O") {
        allMovesRef.current = [...allMovesRef.current, { index: i, player: "O" }];
      }
    }
    prevBoardRef.current = [...board];
  }, [board, isChallenge]);

  // Handle challenge mode game over - auto-progress with animations
  useEffect(() => {
    if (!isChallenge || !gameOver) return;

    if (winner === "O") {
      const timer = setTimeout(() => {
        setChallengeWins(0);
        resetGame(playerStartsFirst);
        setShowFakeReplay(true);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (winner === "X" || isDraw) {
      const timer = setTimeout(() => {
        setChallengeWins((prev) => prev + 1);
        setShowChallengeAnimation(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isChallenge, gameOver, winner, isDraw]);

  const displayName = playerName.trim() || "Player";

  const hasName = playerName.trim().length > 0;

  const getStatusMessage = () => {
    if (winner === "X") return hasName ? `${displayName} Wins! 🎉` : "You Win! 🎉";
    if (winner === "O") return difficulty === "human" ? "Player 2 Wins! 🎉" : "You lost :(";
    if (isDraw) return "It's a Draw! 🤝";
    if (difficulty === "human") {
      return isPlayerTurn ? `${displayName}'s Turn` : "Player 2's Turn";
    }
    return isPlayerTurn ? (hasName ? `${displayName} it's your turn` : "It's your turn") : "The AI is thinking...";
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <FloatingParticles />

      {phase === "playing" && (
        <GameHeader
          onRestart={handleRestart}
          onSwitchPlayers={handleSwitchPlayers}
          onShowScore={() => setShowScoreModal(true)}
          isCheaterMode={actualDifficulty === "cheater"}
          isChallenge={isChallenge}
          onActivateEasterEgg={isChallenge ? activateEasterEgg : undefined}
        />
      )}

      <main className="flex-1 flex items-center justify-center pt-8 sm:pt-16 pb-8 px-4">
        <AnimatePresence mode="wait">
          {phase === "difficulty" && (
            <motion.div
              key="difficulty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <DifficultySelector 
                onSelect={handleDifficultySelect} 
                playerName={playerName}
                onNameChange={handleNameChange}
              />
            </motion.div>
          )}

          {phase === "rolling" && (
            <motion.div
              key="rolling"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <RollingAnimation
                playerName={displayName}
                onComplete={handleRollingComplete}
              />
            </motion.div>
          )}

          {phase === "playing" && (
            <motion.div
              key="playing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              {!isChallenge && (
                <ScoreDisplay
                  playerName={displayName}
                  playerScore={scores.player}
                  computerScore={scores.computer}
                  isHumanVsHuman={difficulty === "human"}
                />
              )}

              <GameStatus
                message={getStatusMessage()}
                currentPlayer={!gameOver ? (isPlayerTurn ? "X" : "O") : undefined}
                isWinner={!!winner}
                isDraw={isDraw}
              />

              <GameBoard
                board={board}
                onCellClick={(index) => {
                  if (isChallenge) {
                    playerMovesRef.current = [...playerMovesRef.current, index];
                    allMovesRef.current = [...allMovesRef.current, { index, player: "X" }];
                  }
                  makeMove(index);
                }}
                winningLine={winningLine}
                disabled={gameOver || (!isPlayerTurn && difficulty !== "human")}
              />

              {isChallenge && (
                <ChallengeProgress
                  winsNeeded={CHALLENGE_WINS_NEEDED}
                  currentWins={challengeWins}
                  justWonOrDrew={showChallengeAnimation}
                  wasADraw={isDraw}
                  onAnimationComplete={() => setShowChallengeAnimation(false)}
                  onContinue={() => {
                    const nextStarter = !playerStartsFirst;
                    setPlayerStartsFirst(nextStarter);
                    playerMovesRef.current = [];
                    allMovesRef.current = [];
                    prevBoardRef.current = Array(9).fill(null);
                    resetGame(nextStarter, true);
                  }}
                  justFailed={showChallengeFailed}
                  onFailAnimationComplete={() => setShowChallengeFailed(false)}
                  onTryAgain={() => {
                    setShowChallengeFailed(false);
                    setChallengeWins(0);
                    playerMovesRef.current = [];
                    allMovesRef.current = [];
                    prevBoardRef.current = Array(9).fill(null);
                    deactivateEasterEgg();
                    setPhase("rolling");
                  }}
                  onClaimPrize={() => setShowDiceCelebration(true)}
                  onViewReplay={() => {
                    resetGame(playerStartsFirst);
                    setShowFakeReplay(true);
                  }}
                  allMoves={allMovesRef.current}
                  playerName={playerName}
                />
              )}

              {gameOver && !isChallenge && (
                <div className="flex flex-col items-center">
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNextRound}
                    className="mt-6 flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg transition-all hover:shadow-lg"
                    style={{ boxShadow: "var(--shadow-glow)" }}
                  >
                    Next Round
                    <ArrowRight className="w-5 h-5" />
                  </motion.button>
                  <NextRoundPromo />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Score Modal */}
      <AnimatePresence>
        {showScoreModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setShowScoreModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-card p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-display text-3xl text-center mb-6">Score Board</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center p-4 rounded-xl bg-secondary/50">
                  <span className="font-semibold">{displayName}</span>
                  <span className="font-display text-2xl text-game-x">{scores.player}</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-xl bg-secondary/50">
                  <span className="font-semibold">{difficulty === "human" ? "Player 2" : "Computer"}</span>
                  <span className="font-display text-2xl text-game-o">{scores.computer}</span>
                </div>
              </div>

              <button
                onClick={() => setShowScoreModal(false)}
                className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
              >
                Back to Game!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Win animation overlay - takes player back to home */}
      <AnimatePresence>
        {showWinAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-background/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center px-8"
            >
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="text-7xl sm:text-8xl mb-4"
              >
                🏆
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="font-display text-4xl sm:text-5xl text-primary mb-4"
              >
                Victory!
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-lg text-muted-foreground mb-8"
              >
                Great game, {displayName}!
              </motion.p>
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring", bounce: 0.5 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowWinAnimation(false);
                  handleRestart();
                }}
                className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all"
                style={{ boxShadow: "var(--shadow-glow)" }}
              >
                Back to Home 🏠
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dice celebration on Claim Prize */}
      <AnimatePresence>
        {showDiceCelebration && (
          <DiceCelebration
            onComplete={() => {
              setShowDiceCelebration(false);
              handleRestart();
            }}
          />
        )}
      </AnimatePresence>

      {/* Fake replay */}
      <AnimatePresence>
        {showFakeReplay && (
          <FakeReplay
            playerMoves={playerMovesRef.current}
            allMoves={allMovesRef.current}
            onComplete={() => {
              setShowFakeReplay(false);
              setShowChallengeFailed(false);
              setChallengeWins(0);
              playerMovesRef.current = [];
              allMovesRef.current = [];
              prevBoardRef.current = Array(9).fill(null);
              deactivateEasterEgg();
              setPhase("rolling");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
