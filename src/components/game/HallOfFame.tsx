import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, User, Crown, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface HallOfFameProps {
  initialName: string;
  onComplete: () => void;
}

interface HofEntry {
  id: string;
  player_name: string;
  created_at: string;
}

const HallOfFame = ({ initialName, onComplete }: HallOfFameProps) => {
  const [name, setName] = useState(initialName);
  const [phase, setPhase] = useState<"enter" | "submitted">("enter");
  const [entries, setEntries] = useState<HofEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchEntries = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("hall_of_fame")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setEntries(data);
    setLoading(false);
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    await supabase.from("hall_of_fame").insert({ player_name: trimmed });
    await fetchEntries();
    setPhase("submitted");
    setSubmitting(false);
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full max-w-sm mx-auto"
    >
      <AnimatePresence mode="wait">
        {phase === "enter" ? (
          <motion.div
            key="enter"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="text-5xl mb-3"
            >
              🏅
            </motion.div>
            <p className="font-display text-xl text-warning mb-4">
              Enter your name for the Hall of Fame!
            </p>
            <div className="relative max-w-xs mx-auto mb-4">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your legendary name"
                maxLength={20}
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-secondary/50 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-warning/50 focus:border-warning transition-all text-center"
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                autoFocus
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSubmit}
              disabled={!name.trim() || submitting}
              className="px-8 py-3 rounded-xl bg-warning text-warning-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <Loader2 className="w-5 h-5 animate-spin mx-auto" />
              ) : (
                "Join the Legends! 🏆"
              )}
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Trophy className="w-6 h-6 text-warning" />
              <h3 className="font-display text-2xl text-warning">Hall of Fame</h3>
              <Trophy className="w-6 h-6 text-warning" />
            </div>

            <div className="max-h-60 overflow-y-auto rounded-xl border border-border bg-secondary/30 backdrop-blur-sm mb-5">
              {loading ? (
                <div className="p-6 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : entries.length === 0 ? (
                <p className="p-6 text-muted-foreground text-sm">No legends yet...</p>
              ) : (
                <ul className="divide-y divide-border">
                  {entries.map((entry, i) => (
                    <motion.li
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-3 px-4 py-3 text-sm"
                    >
                      <span className="w-6 text-center font-bold text-muted-foreground">
                        {i === 0 ? <Crown className="w-4 h-4 text-warning mx-auto" /> : `#${i + 1}`}
                      </span>
                      <span className="flex-1 text-left text-foreground font-medium truncate">
                        {entry.player_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onComplete}
              className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg hover:shadow-xl transition-all"
              style={{ boxShadow: "var(--shadow-glow)" }}
            >
              Claim Your Glory! 🏆
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HallOfFame;
