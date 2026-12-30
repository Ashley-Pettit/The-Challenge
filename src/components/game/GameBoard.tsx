import { motion } from "framer-motion";
import GameCell from "./GameCell";

interface GameBoardProps {
  board: (string | null)[];
  onCellClick: (index: number) => void;
  winningLine: number[] | null;
  disabled?: boolean;
}

const GameBoard = ({ board, onCellClick, winningLine, disabled }: GameBoardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="grid grid-cols-3 gap-2 sm:gap-3 p-4 bg-card/50 rounded-2xl backdrop-blur-sm"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {board.map((cell, index) => (
        <GameCell
          key={index}
          value={cell as "X" | "O" | null}
          onClick={() => onCellClick(index)}
          isWinningCell={winningLine?.includes(index)}
          disabled={disabled}
        />
      ))}
    </motion.div>
  );
};

export default GameBoard;
