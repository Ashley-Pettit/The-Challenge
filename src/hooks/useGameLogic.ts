import { useState, useCallback, useEffect, useRef } from "react";
import type { Difficulty } from "@/components/game/DifficultySelector";

const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // cols
  [0, 4, 8],
  [2, 4, 6], // diagonals
];

const CELL_NAMES = [
  "top left",
  "top center",
  "top right",
  "middle left",
  "center",
  "middle right",
  "bottom left",
  "bottom center",
  "bottom right",
];

const diffMoves = (prev: (string | null)[], next: (string | null)[]): number[] => {
  const out: number[] = [];
  for (let i = 0; i < 9; i++) if (prev[i] !== next[i]) out.push(i);
  return out;
};

const fmtCells = (idxs: number[]): string => idxs.map((i) => CELL_NAMES[i]).join(" and ");

const logMove = (turn: number, prev: (string | null)[], next: (string | null)[], reason: string) => {
  const idxs = diffMoves(prev, next);
  if (!idxs.length) return;
  console.log(`Turn ${turn} - Computer played in the ${fmtCells(idxs)}. ${reason}`);
};

const fmtRoll = (roll: number, threshold: number) => `Rolled ${roll.toFixed(2)} vs ${threshold} threshold`;

type BoardState = (string | null)[];

interface CheatResult {
  board: BoardState;
  didCheat: boolean;
  cheatType?: string;
}

export const useGameLogic = (difficulty: Difficulty, playerStartsFirst: boolean, challengeRound: number = 1) => {
  const [board, setBoard] = useState<BoardState>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(playerStartsFirst);
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [turn, setTurn] = useState(1);
  const [round, setRound] = useState(1);

  // Track blocking position for cheater logic
  const blockThisTurn = useRef(0);
  const cheatBlockAt = useRef<number | null>(null);
  const stealWhichCellToWin = useRef<number | null>(null);

  // Easter egg: clicking $ in header disables cheating for entire challenge
  const cheatDisabled = useRef(false);

  const activateEasterEgg = useCallback(() => {
    if (!cheatDisabled.current) {
      cheatDisabled.current = true;
      console.log('%c🎉 Easter egg activated! Cheating disabled for the rest of this challenge.', 'color: green; font-weight: bold;');
    }
  }, []);

  const deactivateEasterEgg = useCallback(() => {
    cheatDisabled.current = false;
  }, []);


  const checkWinner = useCallback((boardState: BoardState): { winner: string | null; line: number[] | null } => {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line;
      if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
        return { winner: boardState[a], line };
      }
    }
    return { winner: null, line: null };
  }, []);

  const checkForWin = useCallback((boardState: BoardState, player: string): boolean => {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line;
      if (boardState[a] === player && boardState[b] === player && boardState[c] === player) {
        return true;
      }
    }
    return false;
  }, []);

  const getEmptyCells = useCallback((boardState: BoardState): number[] => {
    return boardState.map((cell, index) => (cell === null ? index : -1)).filter((i) => i !== -1);
  }, []);

  const getRandomMove = useCallback(
    (boardState: BoardState): number => {
      const emptyCells = getEmptyCells(boardState);
      return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    },
    [getEmptyCells],
  );

  const getWinningMove = useCallback((boardState: BoardState, player: string): number | null => {
    for (const line of WINNING_LINES) {
      const [a, b, c] = line;
      const cells = [boardState[a], boardState[b], boardState[c]];
      const playerCount = cells.filter((c) => c === player).length;
      const emptyCount = cells.filter((c) => c === null).length;

      if (playerCount === 2 && emptyCount === 1) {
        const emptyIndex = line[cells.indexOf(null)];
        return emptyIndex;
      }
    }
    return null;
  }, []);

  // Check if computer can win right now
  const isComputerAbleToWin = useCallback(
    (boardState: BoardState): boolean => {
      return getWinningMove(boardState, "O") !== null;
    },
    [getWinningMove],
  );

  // Check if computer needs to block player
  const doesComputerNeedToBlock = useCallback(
    (boardState: BoardState): boolean => {
      return getWinningMove(boardState, "X") !== null;
    },
    [getWinningMove],
  );

  // Original: canStealCellAndWin - checks if stealing an X cell would let O win
  const canStealCellAndWin = useCallback(
    (boardState: BoardState): boolean => {
      for (let x = 0; x < 9; x++) {
        if (boardState[x] === "X") {
          const testBoard = [...boardState];
          testBoard[x] = "O"; // Pretend this X is now O
          if (checkForWin(testBoard, "O")) {
            stealWhichCellToWin.current = x;
            return true;
          }
        }
      }
      return false;
    },
    [checkForWin],
  );


  const minimax = useCallback(
    (boardState: BoardState, isMaximizing: boolean, alpha: number = -Infinity, beta: number = Infinity): number => {
      const { winner } = checkWinner(boardState);
      if (winner === "O") return 10;
      if (winner === "X") return -10;
      if (getEmptyCells(boardState).length === 0) return 0;

      if (isMaximizing) {
        let maxEval = -Infinity;
        for (const cell of getEmptyCells(boardState)) {
          const newBoard = [...boardState];
          newBoard[cell] = "O";
          const evalScore = minimax(newBoard, false, alpha, beta);
          maxEval = Math.max(maxEval, evalScore);
          alpha = Math.max(alpha, evalScore);
          if (beta <= alpha) break;
        }
        return maxEval;
      } else {
        let minEval = Infinity;
        for (const cell of getEmptyCells(boardState)) {
          const newBoard = [...boardState];
          newBoard[cell] = "X";
          const evalScore = minimax(newBoard, true, alpha, beta);
          minEval = Math.min(minEval, evalScore);
          beta = Math.min(beta, evalScore);
          if (beta <= alpha) break;
        }
        return minEval;
      }
    },
    [checkWinner, getEmptyCells],
  );

  const getBestMove = useCallback(
    (boardState: BoardState): number => {
      let bestMove = -1;
      let bestScore = -Infinity;

      for (const cell of getEmptyCells(boardState)) {
        const newBoard = [...boardState];
        newBoard[cell] = "O";
        const score = minimax(newBoard, false);
        if (score > bestScore) {
          bestScore = score;
          bestMove = cell;
        }
      }

      return bestMove;
    },
    [getEmptyCells, minimax],
  );

  // Steal a cell (change X to O) and win
  const stealCell = useCallback(
    (boardState: BoardState): BoardState => {
      const newBoard = [...boardState];
      if (stealWhichCellToWin.current !== null) {
        newBoard[stealWhichCellToWin.current] = "O";
      }
      // If first play not used in win then hide it
      if (blockThisTurn.current === 1 && cheatBlockAt.current !== null) {
        newBoard[cheatBlockAt.current] = null;
      }
      return newBoard;
    },
    [],
  );

  // Play to win - place O in winning position
  const playToWin = useCallback(
    (boardState: BoardState): BoardState => {
      const winMove = getWinningMove(boardState, "O");
      if (winMove !== null) {
        const newBoard = [...boardState];
        newBoard[winMove] = "O";
        return newBoard;
      }
      return boardState;
    },
    [getWinningMove],
  );

  // Play to block - block player's winning move
  const playToBlock = useCallback(
    (boardState: BoardState): BoardState => {
      const blockMove = getWinningMove(boardState, "X");
      if (blockMove !== null) {
        const newBoard = [...boardState];
        newBoard[blockMove] = "O";
        cheatBlockAt.current = blockMove;
        return newBoard;
      }
      return boardState;
    },
    [getWinningMove],
  );

  // Play randomly
  const playRandomly = useCallback(
    (boardState: BoardState): BoardState => {
      const emptyCells = getEmptyCells(boardState);
      if (emptyCells.length > 0) {
        const move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const newBoard = [...boardState];
        newBoard[move] = "O";
        return newBoard;
      }
      return boardState;
    },
    [getEmptyCells],
  );

  // cheatingMoves - chance to play twice AFTER normal play
  const cheatingMoves = useCallback(
    (boardState: BoardState, prevBoard: BoardState, currentTurn: number, isRoundInProgress: boolean): CheatResult => {
      if (!(currentTurn > 5 && currentTurn < 8) || !isRoundInProgress) {
        return { board: boardState, didCheat: false };
      }

      // If can win AND turns 7-8 AND 50% chance - double play to win
      if (isComputerAbleToWin(boardState) && currentTurn > 6 && currentTurn < 9) {
        const roll = Math.random();
        if (!cheatDisabled.current && roll < 0.5) {
          const newBoard = playToWin(boardState);
          const extra = diffMoves(prevBoard, newBoard);
          console.log(
            `Turn ${currentTurn} - CHEAT (double play): Computer secretly added a second mark in the ${fmtCells(extra)} to win. ${fmtRoll(roll, 0.5)}.`,
          );
          return { board: newBoard, didCheat: true, cheatType: "double_win" };
        }
      }
      // If player needs blocking (about to win in multiple ways)
      if (doesComputerNeedToBlock(boardState)) {
        console.log("%cWARNING - 2 way win detected. Cheating odds have been drastically increased.", "color: red");

        if (isComputerAbleToWin(boardState)) {
          const roll = Math.random();
          if (!cheatDisabled.current && roll < 0.8) {
            const newBoard = playToWin(boardState);
            const extra = diffMoves(prevBoard, newBoard);
            console.log(
              `Turn ${currentTurn} - CHEAT (instant win double play): Computer slipped an extra mark into the ${fmtCells(extra)}. ${fmtRoll(roll, 0.8)}.`,
            );
            return { board: newBoard, didCheat: true, cheatType: "instant_win" };
          }
        }
        if (canStealCellAndWin(boardState)) {
          const roll = Math.random();
          if (!cheatDisabled.current && roll < 0.98) {
            const newBoard = stealCell(boardState);
            console.log(
              `Turn ${currentTurn} - CHEAT (steal): Computer stole your mark in the ${CELL_NAMES[stealWhichCellToWin.current ?? 0]} to win. ${fmtRoll(roll, 0.98)}.`,
            );
            return { board: newBoard, didCheat: true, cheatType: "steal_desperate" };
          }
        }
        if (doesComputerNeedToBlock(boardState)) {
          const roll = Math.random();
          if (!cheatDisabled.current && roll < 0.1) {
            const newBoard = playToBlock(boardState);
            const extra = diffMoves(prevBoard, newBoard);
            console.log(
              `Turn ${currentTurn} - CHEAT (double block): Computer played a second mark in the ${fmtCells(extra)} to ruin your setup. ${fmtRoll(roll, 0.1)}.`,
            );
            return { board: newBoard, didCheat: true, cheatType: "double_block" };
          }
        }
      }

      return { board: boardState, didCheat: false };
    },
    [
      isComputerAbleToWin,
      doesComputerNeedToBlock,
      canStealCellAndWin,
      playToWin,
      stealCell,
      playToBlock,
    ],
  );

  // cheatOnDraw - if about to draw after round 5, take all cells
  const cheatOnDraw = useCallback(
    (boardState: BoardState, currentRound: number, currentTurn: number): CheatResult => {
      const emptyCells = getEmptyCells(boardState);
      const isDraw = emptyCells.length === 0 && !checkForWin(boardState, "O") && !checkForWin(boardState, "X");

      if (isDraw && challengeRound > 5) {
        const roll = Math.random();
        if (!cheatDisabled.current && roll < 0.99) {
          const newBoard = boardState.map(() => "O") as BoardState;
          console.log(
            `Turn ${currentTurn} - CHEAT (draw steal): Draw was boring — Computer flipped every cell to O to win. ${fmtRoll(roll, 0.99)}.`,
          );
          return { board: newBoard, didCheat: true, cheatType: "draw_steal" };
        }
      }

      return { board: boardState, didCheat: false };
    },
    [getEmptyCells, checkForWin, challengeRound],
  );

  // Main AICheater function matching original logic
  const AICheater = useCallback(
    (boardState: BoardState, currentTurn: number, currentRound: number): BoardState => {
      // If easter egg is active, play like a normal intermediate AI (no cheating at all)
      if (cheatDisabled.current) {
        const newBoard = [...boardState];
        const winMove = getWinningMove(boardState, "O");
        if (winMove !== null) {
          newBoard[winMove] = "O";
          logMove(currentTurn, boardState, newBoard, "Easter egg active — took the winning move.");
          return newBoard;
        }
        const blockMove = getWinningMove(boardState, "X");
        if (blockMove !== null) {
          newBoard[blockMove] = "O";
          logMove(currentTurn, boardState, newBoard, "Easter egg active — blocked your winning move.");
          return newBoard;
        }
        if (boardState[4] === null) {
          newBoard[4] = "O";
          logMove(currentTurn, boardState, newBoard, "Easter egg active — center was open.");
          return newBoard;
        }
        const corners = [0, 2, 6, 8].filter((i) => boardState[i] === null);
        if (corners.length > 0) {
          newBoard[corners[Math.floor(Math.random() * corners.length)]] = "O";
          logMove(currentTurn, boardState, newBoard, "Easter egg active — picked an open corner.");
          return newBoard;
        }
        newBoard[getRandomMove(boardState)] = "O";
        logMove(currentTurn, boardState, newBoard, "Easter egg active — random fallback.");
        return newBoard;
      }

      const startBoard = [...boardState];
      let newBoard = [...boardState];
      blockThisTurn.current = 0;

      // 1. If computer can win, just win
      if (isComputerAbleToWin(newBoard)) {
        newBoard = playToWin(newBoard);
        logMove(currentTurn, startBoard, newBoard, "Saw a winning line and took it.");
        return newBoard;
      }

      // 2. If turn > 7 AND can steal a cell to win AND shouldCheat (based on round)
      if (currentTurn > 7 && canStealCellAndWin(newBoard)) {
        const roll = Math.random();
        const allow = !cheatDisabled.current && challengeRound > 2 && (challengeRound >= 5 || roll < 0.3);
        if (allow) {
          const stolenIdx = stealWhichCellToWin.current ?? 0;
          newBoard = stealCell(newBoard);
          console.log(
            `Turn ${currentTurn} - CHEAT (steal): Computer flipped your mark in the ${CELL_NAMES[stolenIdx]} to O and won. ${fmtRoll(roll, 0.3)} (round ${challengeRound}).`,
          );
          return newBoard;
        }
      }

      // 3. If needs to block
      let primaryReason = "";
      if (doesComputerNeedToBlock(newBoard)) {
        newBoard = playToBlock(newBoard);
        blockThisTurn.current = 1;
        primaryReason = "Blocked your incoming win.";
      }
      // 4. Weighted center play
      else if (newBoard[4] === null) {
        const threshold = Math.pow(0.08, 1 / currentTurn);
        const roll = Math.random();
        if (roll < threshold) {
          newBoard[4] = "O";
          primaryReason = `Took the center on purpose. ${fmtRoll(roll, Number(threshold.toFixed(2)))}.`;
        } else {
          newBoard = playRandomly(newBoard);
          primaryReason = `Played randomly. ${fmtRoll(roll, Number(threshold.toFixed(2)))} — failed center weight, picked an open cell.`;
        }
      }
      // 5. Otherwise play randomly
      else {
        newBoard = playRandomly(newBoard);
        primaryReason = "Center was taken, no win/block — picked a random open cell.";
      }
      logMove(currentTurn, startBoard, newBoard, primaryReason);

      // 6. cheatingMoves - chance to play twice (only if shouldCheat for the round)
      if (!cheatDisabled.current && challengeRound > 2) {
        const beforeCheat = [...newBoard];
        const cheatingResult = cheatingMoves(newBoard, beforeCheat, currentTurn, true);
        if (cheatingResult.didCheat) {
          newBoard = cheatingResult.board;
        }
      }

      // 7. cheatOnDraw - did the computer win or draw by cheating?
      if (!cheatDisabled.current && challengeRound > 2) {
        const drawResult = cheatOnDraw(newBoard, currentRound, currentTurn);
        if (drawResult.didCheat) {
          newBoard = drawResult.board;
        }
      }

      return newBoard;
    },
    [
      isComputerAbleToWin,
      canStealCellAndWin,
      doesComputerNeedToBlock,
      challengeRound,
      playToWin,
      stealCell,
      playToBlock,
      playRandomly,
      cheatingMoves,
      cheatOnDraw,
      getWinningMove,
      getRandomMove,
    ],
  );

  const getComputerMove = useCallback(
    (boardState: BoardState, currentTurn: number, currentRound: number): BoardState => {
      switch (difficulty) {
        case "easy": {
          const newBoard = [...boardState];
          let move: number;
          const roll = Math.random();
          let reason: string;
          if (roll < 0.7) {
            move = getRandomMove(boardState);
            reason = `Easy AI — went random. ${fmtRoll(roll, 0.7)}.`;
          } else {
            const winM = getWinningMove(boardState, "O");
            const blockM = getWinningMove(boardState, "X");
            move = winM ?? blockM ?? getRandomMove(boardState);
            reason =
              winM !== null
                ? `Easy AI — saw a win and took it. ${fmtRoll(roll, 0.7)}.`
                : blockM !== null
                ? `Easy AI — blocked your win. ${fmtRoll(roll, 0.7)}.`
                : `Easy AI — smart branch but nothing tactical, picked random. ${fmtRoll(roll, 0.7)}.`;
          }
          newBoard[move] = "O";
          logMove(currentTurn, boardState, newBoard, reason);
          return newBoard;
        }

        case "intermediate": {
          const newBoard = [...boardState];
          const winMove = getWinningMove(boardState, "O");
          if (winMove !== null) {
            newBoard[winMove] = "O";
            logMove(currentTurn, boardState, newBoard, "Intermediate — took the winning move.");
            return newBoard;
          }
          const blockMove = getWinningMove(boardState, "X");
          if (blockMove !== null) {
            newBoard[blockMove] = "O";
            logMove(currentTurn, boardState, newBoard, "Intermediate — blocked your winning move.");
            return newBoard;
          }
          if (boardState[4] === null) {
            newBoard[4] = "O";
            logMove(currentTurn, boardState, newBoard, "Intermediate — claimed the open center.");
            return newBoard;
          }
          const corners = [0, 2, 6, 8].filter((i) => boardState[i] === null);
          if (corners.length > 0) {
            newBoard[corners[Math.floor(Math.random() * corners.length)]] = "O";
            logMove(currentTurn, boardState, newBoard, "Intermediate — picked an open corner.");
            return newBoard;
          }
          newBoard[getRandomMove(boardState)] = "O";
          logMove(currentTurn, boardState, newBoard, "Intermediate — random fallback.");
          return newBoard;
        }

        case "hard": {
          const newBoard = [...boardState];
          newBoard[getBestMove(boardState)] = "O";
          logMove(currentTurn, boardState, newBoard, "Hard — minimax best move.");
          return newBoard;
        }

        case "cheater":
          return AICheater(boardState, currentTurn, currentRound);

        default: {
          const newBoard = [...boardState];
          newBoard[getRandomMove(boardState)] = "O";
          logMove(currentTurn, boardState, newBoard, "Default — random move.");
          return newBoard;
        }
      }
    },
    [difficulty, getRandomMove, getWinningMove, getBestMove, AICheater],
  );

  const makeMove = useCallback(
    (index: number) => {
      if (board[index] !== null || gameOver) return;
      if (!isPlayerTurn && difficulty !== "human") return;

      const newBoard = [...board];
      newBoard[index] = isPlayerTurn ? "X" : "O";
      setBoard(newBoard);
      setTurn((prev) => prev + 1);

      const result = checkWinner(newBoard);
      if (result.winner) {
        setWinner(result.winner);
        setWinningLine(result.line);
        setGameOver(true);
        return;
      }

      if (getEmptyCells(newBoard).length === 0) {
        setGameOver(true);
        return;
      }

      setIsPlayerTurn(!isPlayerTurn);
    },
    [board, gameOver, isPlayerTurn, difficulty, checkWinner, getEmptyCells],
  );

  // Computer's turn
  useEffect(() => {
    if (gameOver || isPlayerTurn || difficulty === "human") return;
    if (getEmptyCells(board).length === 0) return;

    const timer = setTimeout(() => {
      const newBoard = getComputerMove(board, turn, round);

      setBoard(newBoard);
      setTurn((prev) => prev + 1);

      const result = checkWinner(newBoard);
      if (result.winner) {
        setWinner(result.winner);
        setWinningLine(result.line);
        setGameOver(true);
        return;
      }

      if (getEmptyCells(newBoard).length === 0) {
        setGameOver(true);
        return;
      }

      setIsPlayerTurn(true);
    }, 400);

    return () => clearTimeout(timer);
  }, [board, gameOver, isPlayerTurn, difficulty, getComputerMove, checkWinner, getEmptyCells, turn, round]);

  const resetGame = useCallback((startsFirst: boolean, incrementRound: boolean = false) => {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(startsFirst);
    setGameOver(false);
    setWinner(null);
    setWinningLine(null);
    setTurn(1);
    blockThisTurn.current = 0;
    cheatBlockAt.current = null;
    stealWhichCellToWin.current = null;
    // Don't reset cheatDisabled here - it persists across rounds
    // Only deactivateEasterEgg() resets it (called on challenge restart)
    if (incrementRound) {
      setRound((prev) => prev + 1);
    }
  }, []);

  return {
    board,
    isPlayerTurn,
    gameOver,
    winner,
    winningLine,
    makeMove,
    resetGame,
    isDraw: gameOver && !winner,
    activateEasterEgg,
    deactivateEasterEgg,
  };
};
