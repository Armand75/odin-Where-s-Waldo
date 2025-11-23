import { useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Plus } from "lucide-react";



export function LabelForm({ onSubmit, onCancel }) {
  const [label, setLabel] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (label.trim()) {
      onSubmit(label.trim());
      setLabel("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="text"
        placeholder="Enter character name..."
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        autoFocus
        className="flex-1"
      />
      <Button type="submit" size="sm">
        <Plus className="h-4 w-4 mr-1" />
        Add
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onCancel}>
        Cancel
      </Button>
    </form>
  );
}
