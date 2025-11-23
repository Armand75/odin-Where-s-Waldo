import { useEffect, useState } from "react";
import { Clock } from "lucide-react";



export function GameTimer({ isRunning, onTick, reset }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      setSeconds(0);
    }
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning) {
      onTick?.(seconds);
    }
  }, [seconds, isRunning, onTick]);

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    <div className="flex items-center gap-2">
      <Clock className="h-5 w-5" />
      <span className="text-2xl tabular-nums">
        {minutes.toString().padStart(2, "0")}:{remainingSeconds.toString().padStart(2, "0")}
      </span>
    </div>
  );
}