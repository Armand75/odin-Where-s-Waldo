import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

function SelectRadix({ characters, foundCharacters, onSelect }) {
  return (
    <Select onValueChange={onSelect}>
      <SelectTrigger className="w-[200px] bg-white">
        <SelectValue placeholder="Select character" />
      </SelectTrigger>
      <SelectContent>
        {characters
          .filter((char) => !foundCharacters.has(char.id))
          .map((char) => (
            <SelectItem key={char.id} value={char.id}>
              {char.name}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}

export { SelectRadix };
