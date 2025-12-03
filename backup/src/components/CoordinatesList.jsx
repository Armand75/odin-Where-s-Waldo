import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Trash2, Download, Upload } from "lucide-react";
import { Label } from "./ui/label";


export function CoordinatesList({
  coordinates,
  onDelete,
  onSelect,
  selectedId,
  onExport,
  onImport,
}) {
  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result);
          onImport(data);
        } catch (error) {
          alert("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2>Labeled Coordinates ({coordinates.length})</h2>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            disabled={coordinates.length === 0}
          >
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
          <Label htmlFor="import-file">
            <Button variant="outline" size="sm" asChild>
              <span>
                <Upload className="h-4 w-4 mr-1" />
                Import
              </span>
            </Button>
          </Label>
          <input
            id="import-file"
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {coordinates.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">
            Click on the image to add coordinate labels
          </p>
        ) : (
          coordinates.map((coord) => (
            <div
              key={coord.id}
              className={`flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                selectedId === coord.id
                  ? 'bg-red-100 border border-red-300'
                  : 'bg-muted hover:bg-muted/70'
              }`}
              onClick={() => onSelect(coord.id)}
            >
              <div className="flex-1">
                <div>{coord.label}</div>
                <div className="text-sm text-muted-foreground">
                  x: {Math.round(coord.x)}, y: {Math.round(coord.y)}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(coord.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
