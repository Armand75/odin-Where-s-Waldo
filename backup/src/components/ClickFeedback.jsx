import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import { motion } from "motion/react";

export function ClickFeedback({ x, y, success, characterName, onComplete }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  // Only show feedback for successful finds
  if (!success) {
    onComplete();
    return null;
  }

  return (
    <motion.div
      className="absolute pointer-events-none z-50"
      style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.8, opacity: 0 }}
    >
      <div className="flex flex-col items-center gap-2">
        <CheckCircle className="h-16 w-16 text-green-500" />
        {characterName && (
          <div className="bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
            Found {characterName}!
          </div>
        )}
      </div>
    </motion.div>
  );
}