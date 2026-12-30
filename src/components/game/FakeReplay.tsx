import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { User, Monitor } from "lucide-react";

interface FakeReplayProps {
  playerMoves: number[];
  allMoves: { index: number; player: "X" | "O" }[];
  onComplete: () => void;
}

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function findWinningLine(board: (string | null)[]): number[] | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return line;
    }
  }
  return null;
}

function getWinningMove(board: (string | null)[], player: string): number | null {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    const cells = [board[a], board[b], board[c]];
    const count = cells.filter((v) => v === player).length;
    const emptyIdx = cells.indexOf(null);
    if (count === 2 && emptyIdx !== -1) return line[emptyIdx];
  }
  return null;
}

function tryBuildWithRealMoves(
  allMoves: { index: number; player: "X" | "O" }[],
  maxReal: number,
): { moves: { index: number; player: "X" | "O" }[]; valid: boolean } {
  const moves: { index: number; player: "X" | "O" }[] = [];
  const sim: (string | null)[] = Array(9).fill(null);

  const place = (idx: number, p: "X" | "O") => {
    if (sim[idx] !== null) return false;
    sim[idx] = p;
    moves.push({ index: idx, player: p });
    return true;
  };

  const empty = () => Array.from({ length: 9 }, (_, i) => i).filter((i) => sim[i] === null);

  // Filter real moves to enforce strict alternation (X, O, X, O...)
  // X always goes first in our game
  const realToUse = allMoves.slice(0, maxReal);
  let expectX = true; // X goes first
  for (const move of realToUse) {
    const expectedPlayer = expectX ? "X" : "O";

    // Skip moves that break alternation (e.g. AI double-plays from cheating)
    if (move.player !== expectedPlayer) continue;

    // Don't let X win
    if (move.player === "X") {
      const testBoard = [...sim];
      testBoard[move.index] = "X";
      if (findWinningLine(testBoard)) break;
    }

    if (sim[move.index] !== null) continue; // skip if cell taken

    place(move.index, move.player);

    // If O won from real moves, great
    if (findWinningLine(sim)) return { moves, valid: true };

    expectX = !expectX;
  }

  // Determine whose turn it is based on piece count
  const xCount = sim.filter((c) => c === "X").length;
  const oCount = sim.filter((c) => c === "O").length;
  let nextIsX = xCount === oCount; // X goes when counts are equal

  // Fabricate alternating moves where O wins
  let iter = 0;
  while (empty().length > 0 && !findWinningLine(sim) && iter < 20) {
    iter++;
    if (nextIsX) {
      const oWinCell = getWinningMove(sim, "O");
      const candidates = empty().filter((c) => {
        const test = [...sim];
        test[c] = "X";
        if (findWinningLine(test)) return false;
        return c !== oWinCell;
      });
      const safeCandidates =
        candidates.length > 0
          ? candidates
          : empty().filter((c) => {
              const test = [...sim];
              test[c] = "X";
              return !findWinningLine(test);
            });
      if (safeCandidates.length > 0) {
        place(safeCandidates[0], "X");
      } else {
        return { moves, valid: false };
      }
    } else {
      const winMove = getWinningMove(sim, "O");
      if (winMove !== null) {
        place(winMove, "O");
      } else {
        const blockX = getWinningMove(sim, "X");
        if (blockX !== null) {
          place(blockX, "O");
        } else {
          const strategic = [4, 0, 2, 6, 8, 1, 3, 5, 7].find((c) => sim[c] === null);
          if (strategic !== undefined) place(strategic, "O");
        }
      }
    }
    nextIsX = !nextIsX;
  }

  const winLine = findWinningLine(sim);
  const oWon = winLine && sim[winLine[0]] === "O";
  return { moves, valid: !!oWon };
}

function buildScript(allMoves: { index: number; player: "X" | "O" }[]) {
  // Try with as many real moves as possible, reducing until we get a valid O win
  for (let maxReal = allMoves.length; maxReal >= 0; maxReal--) {
    const result = tryBuildWithRealMoves(allMoves, maxReal);
    if (result.valid) return result.moves;
  }
  // Ultimate fallback: a simple scripted O win
  return [
    { index: 4, player: "X" as const },
    { index: 0, player: "O" as const },
    { index: 8, player: "X" as const },
    { index: 2, player: "O" as const },
    { index: 5, player: "X" as const },
    { index: 1, player: "O" as const },
  ];
}

const ReplayCell = ({
  value,
  isWinning,
  highlight,
}: {
  value: "X" | "O" | null;
  isWinning: boolean;
  highlight?: "mistake" | "suggestion" | null;
}) => {
  const highlightClass =
    highlight === "mistake"
      ? "border-red-500 bg-red-500/20 shadow-[0_0_20px_rgba(239,68,68,0.6)] animate-pulse"
      : highlight === "suggestion"
      ? "border-yellow-400 bg-yellow-400/20 shadow-[0_0_25px_rgba(250,204,21,0.8)]"
      : "";

  return (
    <div
      className={`relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 rounded-xl
        bg-game-cell border-2 border-border flex items-center justify-center
        cursor-not-allowed transition-all duration-300
        ${isWinning ? "border-green-500 bg-green-500/20" : ""}
        ${highlightClass}
        ${highlight ? "opacity-100" : "opacity-70"}`}
    >
      {value && highlight !== "mistake" && (
        <motion.span
          initial={{ scale: 0, opacity: 0 }}
          animate={isWinning ? { scale: [1, 1.1, 1], opacity: 1 } : { scale: 1, opacity: 1 }}
          transition={isWinning ? { scale: { repeat: Infinity, duration: 1 }, duration: 0.15 } : { duration: 0.15 }}
          className={`flex items-center justify-center ${
            isWinning ? "text-green-400 drop-shadow-[0_0_20px_rgba(34,197,94,0.7)]" : "text-foreground"
          }`}
        >
          {value === "X" ? (
            <User className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14" />
          ) : (
            <Monitor className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14" />
          )}
        </motion.span>
      )}
      {highlight === "mistake" && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center justify-center text-red-400 leading-tight drop-shadow-[0_0_8px_rgba(239,68,68,0.7)]"
        >
          <User className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12" />
          <span className="mt-0.5 text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wide text-center">
            Wrong<br />play
          </span>
        </motion.div>
      )}
      {highlight === "suggestion" && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0.9, 1.05, 1], opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center justify-center text-yellow-300 leading-tight drop-shadow-[0_0_10px_rgba(250,204,21,0.9)]"
        >
          <User className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12" />
          <span className="mt-0.5 text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wide text-center">
            Correct<br />play
          </span>
        </motion.div>
      )}
    </div>
  );
};

function findMistake(script: { index: number; player: "X" | "O" }[]): { played: number; suggested: number } | null {
  // Find the last X move in the script
  let lastXStep = -1;
  for (let i = script.length - 1; i >= 0; i--) {
    if (script[i].player === "X") {
      lastXStep = i;
      break;
    }
  }
  if (lastXStep === -1) return null;

  // Reconstruct board state just before that X move
  const sim: (string | null)[] = Array(9).fill(null);
  for (let i = 0; i < lastXStep; i++) {
    sim[script[i].index] = script[i].player;
  }
  const playedIdx = script[lastXStep].index;

  // 1. X winning move
  const xWin = getWinningMove(sim, "X");
  if (xWin !== null && xWin !== playedIdx) return { played: playedIdx, suggested: xWin };

  // 2. Block O's winning move
  const oWin = getWinningMove(sim, "O");
  if (oWin !== null && oWin !== playedIdx) return { played: playedIdx, suggested: oWin };

  // 3. Center
  if (sim[4] === null && playedIdx !== 4) return { played: playedIdx, suggested: 4 };

  // 4. Corner
  const corner = [0, 2, 6, 8].find((c) => sim[c] === null && c !== playedIdx);
  if (corner !== undefined) return { played: playedIdx, suggested: corner };

  return null;
}


const FakeReplay = ({ playerMoves, allMoves, onComplete }: FakeReplayProps) => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [step, setStep] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [done, setDone] = useState(false); // playback finished (win found or all moves played)

  const script = useMemo(() => buildScript(allMoves), [allMoves]);
  const mistake = useMemo(() => findMistake(script), [script]);

  // Step through moves
  useEffect(() => {
    if (done || showResult) return;
    if (step >= script.length) {
      setDone(true);
      return;
    }

    const timer = setTimeout(() => {
      const move = script[step];
      setBoard((prev) => {
        const newBoard = [...prev];
        newBoard[move.index] = move.player;
        return newBoard;
      });
      setStep((s) => s + 1);
    }, 900);

    return () => clearTimeout(timer);
  }, [step, script, done, showResult]);

  // After each board update, check for winner
  useEffect(() => {
    if (done || showResult) return;
    const win = findWinningLine(board);
    if (win) {
      setWinningLine(win);
      setDone(true);
    }
  }, [board, done, showResult]);

  // Once done, show result after 10s delay
  useEffect(() => {
    if (!done || showResult) return;
    const timer = setTimeout(() => setShowResult(true), 10000);
    return () => clearTimeout(timer);
  }, [done, showResult]);

  if (showResult) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-background/95 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center px-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-7xl sm:text-8xl mb-6"
          >
            😢
          </motion.div>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="font-display text-3xl sm:text-4xl text-destructive mb-4"
          >
            Sorry but you lost :(
          </motion.h2>
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-muted-foreground mb-8"
          >
            Want to try again?
          </motion.p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", bounce: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onComplete}
              className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all"
              style={{ boxShadow: "var(--shadow-glow)" }}
            >
              Try Again? 🎲
            </motion.button>
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6, type: "spring", bounce: 0.5 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setBoard(Array(9).fill(null));
                setStep(0);
                setWinningLine(null);
                setDone(false);
                setShowResult(false);
              }}
              className="px-6 py-4 rounded-xl bg-secondary text-secondary-foreground font-semibold text-base hover:bg-secondary/80 transition-all"
            >
              ▶ Watch Replay Again
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-background/95 backdrop-blur-md px-4 py-6 overflow-y-auto"
    >
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-4"
      >
        <div className="text-5xl sm:text-6xl mb-2">😢</div>
        <h2 className="font-display text-2xl sm:text-3xl text-destructive mb-1">
          Oh no, you lost your streak!
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          The Hall of Fame slips away... for now :(
        </p>
      </motion.div>

      <motion.div className="flex items-center gap-6 mb-3">
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="w-4 h-4" /> You
        </span>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <Monitor className="w-4 h-4" /> AI
        </span>
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-xs sm:text-sm text-muted-foreground mb-3"
      >
        📹 Reviewing your game...
      </motion.p>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-3 gap-2 sm:gap-3 p-4 bg-card/50 rounded-2xl backdrop-blur-sm"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        {board.map((cell, index) => {
          let highlight: "mistake" | "suggestion" | null = null;
          if (done && mistake) {
            if (index === mistake.played) highlight = "mistake";
            else if (index === mistake.suggested) highlight = "suggestion";
          }
          return (
            <ReplayCell
              key={index}
              value={cell as "X" | "O" | null}
              isWinning={winningLine?.includes(index) ?? false}
              highlight={highlight}
            />
          );
        })}
      </motion.div>
      {done && mistake && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-center text-sm sm:text-base font-semibold px-4"
        >
          <span className="text-red-400">Your move</span>
          <span className="text-muted-foreground"> — you should have played </span>
          <span className="text-yellow-300">here</span>
          <span className="text-muted-foreground"> instead!</span>
        </motion.p>
      )}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-3 text-xs text-muted-foreground"
      >
        Move {Math.min(step, script.length)} / {script.length}
      </motion.p>

      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onComplete}
        className="mt-5 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-base shadow-lg hover:shadow-xl transition-all"
        style={{ boxShadow: "var(--shadow-glow)" }}
      >
        Try Again? 🎲
      </motion.button>
    </motion.div>
  );
};

export default FakeReplay;
