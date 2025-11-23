import { Check } from "lucide-react";
import { Card } from "./ui/card";
import { CharacterHint } from "./CharacterHint";

export function CharacterToFind({ name, found, onClick, description }) {
  return (
    <Card
      className={`p-3 transition-all cursor-pointer ${
        found
          ? "bg-green-100 border-green-300"
          : "bg-white hover:bg-gray-50"
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <span className={found ? "line-through text-muted-foreground" : ""}>
          {name}
        </span>
        <div className="flex items-center gap-1">
          {description && <CharacterHint name={name} description={description} />}
          {found && (
            <Check className="h-5 w-5 text-green-600" />
          )}
        </div>
      </div>
    </Card>
  );
}