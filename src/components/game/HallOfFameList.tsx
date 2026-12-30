import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Crown, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface HofEntry {
  id: string;
  player_name: string;
  created_at: string;
}

const HallOfFameList = () => {
  const [entries, setEntries] = useState<HofEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEntries = async () => {
      const { data } = await supabase
        .from("hall_of_fame")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(10);
      if (data) setEntries(data);
      setLoading(false);
    };
    fetchEntries();
  }, []);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center p-8"
      >
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </motion.div>
    );
  }

  if (entries.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="w-full"
    >
      <div className="rounded-2xl border border-warning/20 bg-card/80 backdrop-blur-sm overflow-hidden">
        <div className="flex items-center justify-center gap-2 px-4 py-3 border-b border-border/50"
          style={{ background: "linear-gradient(135deg, hsl(45 93% 47% / 0.1), hsl(263 70% 58% / 0.1))" }}
        >
          <Trophy className="w-4 h-4 text-warning" />
          <h3 className="font-display text-base text-warning tracking-wide">Hall of Fame</h3>
          <Trophy className="w-4 h-4 text-warning" />
        </div>

        <ul className="divide-y divide-border/30 max-h-64 overflow-y-auto">
          {entries.map((entry, i) => (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.05 }}
              className="flex items-center gap-3 px-4 py-2.5 text-sm"
            >
              <span className="w-6 text-center shrink-0">
                {i === 0 ? (
                  <Crown className="w-4 h-4 text-warning mx-auto" />
                ) : (
                  <span className="text-xs font-bold text-muted-foreground">#{i + 1}</span>
                )}
              </span>
              <span className="flex-1 text-foreground font-medium truncate text-sm">
                {entry.player_name}
              </span>
              <span className="text-[10px] text-muted-foreground/70 shrink-0">
                {new Date(entry.created_at).toLocaleDateString()}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

export default HallOfFameList;
