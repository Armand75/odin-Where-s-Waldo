import { X } from "lucide-react";
import { Button } from "./ui/button";

export function CoordinateMarker({ x, y, label, id, onDelete, isSelected, onClick }) {
  return (
    <div
      className="absolute group cursor-pointer"
      style={{ left: `${x}px`, top: `${y}px`, transform: 'translate(-50%, -50%)' }}
      onClick={onClick}
    >
      {/* Marker dot */}
      <div
        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
          isSelected
            ? 'bg-red-500 border-red-700'
            : 'bg-blue-500 border-blue-700'
        }`}
      >
        <div className="w-2 h-2 bg-white rounded-full" />
      </div>
      
      {/* Label */}
      <div
        className={`absolute top-8 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-1 rounded text-white text-sm flex items-center gap-1 ${
          isSelected
            ? 'bg-red-600'
            : 'bg-blue-600'
        }`}
      >
        {label}
        <Button
          variant="ghost"
          size="sm"
          className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 hover:bg-transparent"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}
