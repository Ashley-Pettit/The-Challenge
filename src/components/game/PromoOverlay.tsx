import { motion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import promoMathsImg from "@/assets/promo-maths.jpg";
import promoWebsitesImg from "@/assets/promo-websites.jpg";

type PromoType = "maths" | "websites" | null;

interface PromoOverlayProps {
  type: PromoType;
  onClose: () => void;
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
    subtitle:
      "We can add fun games if you like! Message Ashley@digital380.com.au to find out more!",
    image: promoWebsitesImg,
    url: "https://medical-websites.ashley-98e.workers.dev",
    buttonText: "Check It Out! 🌐",
  },
};

let _failCount = 0;
let _lastShowedPromo = false;

export function resetPromoState() {
  _failCount = 0;
  _lastShowedPromo = false;
}

export function pickPromoType(): PromoType {
  _failCount++;
  // Never on first failure, never twice in a row
  if (_failCount <= 1 || _lastShowedPromo) {
    _lastShowedPromo = false;
    return null;
  }
  const roll = Math.random();
  // ~50% maths, ~25% websites
  if (roll < 0.5) { _lastShowedPromo = true; return "maths"; }
  if (roll < 0.75) { _lastShowedPromo = true; return "websites"; }
  _lastShowedPromo = false;
  return null;
}

const PromoOverlay = ({ type, onClose }: PromoOverlayProps) => {
  if (!type) return null;
  const promo = promos[type];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-background/90 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.7, opacity: 0, y: 30 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="relative bg-card rounded-2xl shadow-2xl max-w-sm w-full mx-4 overflow-hidden border border-border"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-background/60 hover:bg-background/90 transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>

        {/* Image */}
        <div className="w-full h-44 overflow-hidden">
          <img
            src={promo.image}
            alt={promo.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <h3 className="font-display text-2xl text-foreground mb-2">
            {promo.title}
          </h3>
          <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
            {promo.subtitle}
          </p>

          <a
            href={promo.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-base shadow-lg hover:shadow-xl hover:scale-105 transition-all"
            style={{ boxShadow: "var(--shadow-glow)" }}
          >
            {promo.buttonText}
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            onClick={onClose}
            className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            No thanks, keep playing
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PromoOverlay;
