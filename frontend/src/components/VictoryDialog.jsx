import { Trophy } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "./ui/dialog";
import { Button } from "./ui/button";

export function VictoryDialog({ open, timeInSeconds, onPlayAgain, onClose, username }) {
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = timeInSeconds % 60;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <Trophy className="h-16 w-16 text-yellow-500" />
          </div>
          <DialogTitle className="text-center text-2xl">
            Congratulations, {username}! 🎉
          </DialogTitle>
          <DialogDescription className="text-center space-y-4">
            <p className="text-lg">You found all the characters!</p>
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-2xl">
                Time: {minutes > 0 ? `${minutes}m ` : ""}
                {seconds}s
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <Button onClick={onPlayAgain} size="lg" className="w-full">
          Play Again
        </Button>
      </DialogContent>
      <DialogClose />
    </Dialog>
  );
}
