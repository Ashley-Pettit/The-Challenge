import { motion } from "framer-motion";

const FloatingParticles = () => {
  return (
    <>
      {/* Floating particles */}
      <div className="floating-particles">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="particle" />
        ))}
      </div>

      {/* Floating orbs with glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Large cyan orb */}
        <motion.div
          className="absolute w-64 h-64 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, hsl(174 72% 56%) 0%, transparent 70%)",
            filter: "blur(40px)",
          }}
          animate={{
            x: [0, 100, 50, 0],
            y: [0, 50, 100, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          initial={{ top: "10%", left: "10%" }}
        />

        {/* Medium pink orb */}
        <motion.div
          className="absolute w-48 h-48 rounded-full opacity-15"
          style={{
            background: "radial-gradient(circle, hsl(340 82% 65%) 0%, transparent 70%)",
            filter: "blur(30px)",
          }}
          animate={{
            x: [0, -80, -40, 0],
            y: [0, 80, 40, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          initial={{ top: "60%", right: "15%" }}
        />

        {/* Small gold orb */}
        <motion.div
          className="absolute w-32 h-32 rounded-full opacity-20"
          style={{
            background: "radial-gradient(circle, hsl(38 92% 50%) 0%, transparent 70%)",
            filter: "blur(20px)",
          }}
          animate={{
            x: [0, 60, 30, 0],
            y: [0, -40, -80, 0],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          initial={{ bottom: "20%", left: "30%" }}
        />

        {/* Extra large ambient orb */}
        <motion.div
          className="absolute w-96 h-96 rounded-full opacity-10"
          style={{
            background: "radial-gradient(circle, hsl(174 72% 56%) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.15, 0.1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          initial={{ top: "40%", right: "40%" }}
        />

        {/* Purple aurora sweep */}
        <motion.div
          className="absolute w-[500px] h-[200px] rounded-full opacity-[0.08]"
          style={{
            background: "linear-gradient(90deg, transparent, hsl(263 70% 58%), hsl(290 70% 50%), transparent)",
            filter: "blur(50px)",
          }}
          animate={{
            x: [-200, 300, -200],
            y: [0, -50, 0],
            rotate: [-5, 5, -5],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          initial={{ top: "30%", left: "-10%" }}
        />

        {/* Cyan streak */}
        <motion.div
          className="absolute w-[400px] h-[3px] rounded-full opacity-[0.12]"
          style={{
            background: "linear-gradient(90deg, transparent, hsl(174 72% 56%), transparent)",
            filter: "blur(2px)",
          }}
          animate={{
            x: [-400, 800],
            opacity: [0, 0.15, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 4,
          }}
          initial={{ top: "45%", left: "0%" }}
        />

        {/* Secondary pink streak */}
        <motion.div
          className="absolute w-[300px] h-[2px] rounded-full opacity-[0.1]"
          style={{
            background: "linear-gradient(90deg, transparent, hsl(340 82% 65%), transparent)",
            filter: "blur(1px)",
          }}
          animate={{
            x: [400, -400],
            opacity: [0, 0.12, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            repeatDelay: 6,
          }}
          initial={{ top: "65%", right: "0%" }}
        />
      </div>

      {/* Geometric shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Rotating triangle */}
        <motion.div
          className="absolute w-16 h-16 opacity-10"
          style={{
            top: "15%",
            right: "20%",
            borderLeft: "8px solid transparent",
            borderRight: "8px solid transparent",
            borderBottom: "14px solid hsl(174 72% 56%)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        />

        {/* Rotating square */}
        <motion.div
          className="absolute w-12 h-12 border-2 border-game-o/20"
          style={{ bottom: "25%", left: "15%" }}
          animate={{ rotate: -360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        />

        {/* Pulsing circle */}
        <motion.div
          className="absolute w-8 h-8 rounded-full border-2 border-warning/20"
          style={{ top: "70%", right: "30%" }}
          animate={{ scale: [1, 1.5, 1], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating X */}
        <motion.div
          className="absolute font-display text-4xl text-primary/10"
          style={{ top: "25%", left: "5%" }}
          animate={{ y: [-10, 10, -10], rotate: [0, 15, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          X
        </motion.div>

        {/* Floating O */}
        <motion.div
          className="absolute font-display text-4xl text-game-o/10"
          style={{ bottom: "15%", right: "8%" }}
          animate={{ y: [10, -10, 10], rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        >
          O
        </motion.div>

        {/* Small diamond */}
        <motion.div
          className="absolute w-6 h-6 border border-primary/15"
          style={{ top: "50%", left: "8%", transform: "rotate(45deg)" }}
          animate={{
            y: [-20, 20, -20],
            opacity: [0.1, 0.25, 0.1],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Grid dots pattern */}
        <motion.div
          className="absolute opacity-[0.04]"
          style={{
            top: "20%",
            right: "5%",
            width: "120px",
            height: "120px",
            backgroundImage: "radial-gradient(circle, hsl(174 72% 56%) 1.5px, transparent 1.5px)",
            backgroundSize: "20px 20px",
          }}
          animate={{ opacity: [0.03, 0.07, 0.03] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Hexagon outline */}
        <motion.div
          className="absolute opacity-[0.08]"
          style={{ bottom: "35%", right: "12%" }}
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ rotate: { duration: 50, repeat: Infinity, ease: "linear" }, scale: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
        >
          <svg width="40" height="46" viewBox="0 0 40 46" fill="none">
            <path d="M20 1L38 12V34L20 45L2 34V12L20 1Z" stroke="hsl(263 70% 58%)" strokeWidth="1.5" />
          </svg>
        </motion.div>

        {/* Floating plus sign */}
        <motion.div
          className="absolute text-2xl font-light text-warning/10"
          style={{ top: "80%", left: "25%" }}
          animate={{ y: [-8, 8, -8], rotate: [0, 90, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        >
          +
        </motion.div>
      </div>
    </>
  );
};

export default FloatingParticles;
