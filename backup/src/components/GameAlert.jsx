import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { CheckCircle, XCircle } from "lucide-react";

export function GameAlert({ type, character, onClose }) {
  const isCorrect = type === "correct";
  
  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-in fade-in slide-in-from-top-2 duration-300">
      <Alert variant={isCorrect ? "default" : "destructive"} className="shadow-lg">
        {isCorrect ? (
          <CheckCircle className="text-green-600" />
        ) : (
          <XCircle className="text-destructive" />
        )}
        <AlertTitle>
          {isCorrect ? "Correct!" : "Wrong Spot"}
        </AlertTitle>
        <AlertDescription>
          {isCorrect
            ? `You found ${character}!`
            : "That's not the right character. Try again!"}
        </AlertDescription>
      </Alert>
    </div>
  );
}