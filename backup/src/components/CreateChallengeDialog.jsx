// src/components/CreateChallengeDialog.jsx
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { challengeApi } from "../api";
import { Upload, X, Plus } from "lucide-react";

export function CreateChallengeDialog({ open, onClose, onCreated }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    image: null,
    imagePreview: null,
    imageWidth: 0,
    imageHeight: 0,
    characters: [],
  });
  const [currentChar, setCurrentChar] = useState({
    name: "",
    description: "",
    x: 0,
    y: 0,
    radius: 30,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be less than 10MB");
      return;
    }

    setError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setFormData({
          ...formData,
          image: file,
          imagePreview: event.target.result,
          imageWidth: img.width,
          imageHeight: img.height,
        });
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleImageClick = (e) => {
    if (!formData.imagePreview) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setCurrentChar({
      ...currentChar,
      x: parseFloat(x.toFixed(2)),
      y: parseFloat(y.toFixed(2)),
    });
  };

  const addCharacter = () => {
    if (!currentChar.name.trim()) {
      setError("Character name is required");
      return;
    }

    if (currentChar.x === 0 && currentChar.y === 0) {
      setError("Click on the image to set character position");
      return;
    }

    setError("");
    setFormData({
      ...formData,
      characters: [...formData.characters, { ...currentChar }],
    });

    setCurrentChar({
      name: "",
      description: "",
      x: 0,
      y: 0,
      radius: 30,
    });
  };

  const removeCharacter = (index) => {
    setFormData({
      ...formData,
      characters: formData.characters.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.image) {
      setError("Please select an image");
      return;
    }

    if (formData.characters.length === 0) {
      setError("Please add at least one character");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("image", formData.image);
      data.append("imageWidth", formData.imageWidth.toString());
      data.append("imageHeight", formData.imageHeight.toString());
      data.append("characters", JSON.stringify(formData.characters));

      await challengeApi.create(data);
      
      // Reset form
      setFormData({
        title: "",
        description: "",
        image: null,
        imagePreview: null,
        imageWidth: 0,
        imageHeight: 0,
        characters: [],
      });
      
      onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Challenge</DialogTitle>
          <DialogDescription>
            Upload an image and mark character locations
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Title</label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              required
              placeholder="Beach Scene"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description (optional)
            </label>
            <Input
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Find all the characters on the busy beach"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Image</label>
            <div className="border-2 border-dashed rounded-lg p-4">
              {!formData.imagePreview ? (
                <div className="text-center">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Max size: 10MB. Supported: JPG, PNG, GIF, WebP
                  </p>
                </div>
              ) : (
                <div>
                  <div className="relative">
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      className="w-full cursor-crosshair"
                      onClick={handleImageClick}
                    />
                    {/* Show character positions */}
                    {formData.characters.map((char, index) => (
                      <div
                        key={index}
                        className="absolute border-2 border-red-500 rounded-full bg-red-500/20 pointer-events-none"
                        style={{
                          left: `${char.x}%`,
                          top: `${char.y}%`,
                          width: `${(char.radius / formData.imageWidth) * 100 * 2}%`,
                          height: `${(char.radius / formData.imageHeight) * 100 * 2}%`,
                          transform: "translate(-50%, -50%)",
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    📍 Click on the image to set character position
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Image size: {formData.imageWidth} x {formData.imageHeight}px
                  </p>
                </div>
              )}
            </div>
          </div>

          {formData.imagePreview && (
            <>
              <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                <h3 className="font-medium">Add Character</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Character name *"
                    value={currentChar.name}
                    onChange={(e) =>
                      setCurrentChar({ ...currentChar, name: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Description"
                    value={currentChar.description}
                    onChange={(e) =>
                      setCurrentChar({
                        ...currentChar,
                        description: e.target.value,
                      })
                    }
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="X %"
                    value={currentChar.x}
                    onChange={(e) =>
                      setCurrentChar({
                        ...currentChar,
                        x: parseFloat(e.target.value),
                      })
                    }
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Y %"
                    value={currentChar.y}
                    onChange={(e) =>
                      setCurrentChar({
                        ...currentChar,
                        y: parseFloat(e.target.value),
                      })
                    }
                  />
                  <Input
                    type="number"
                    placeholder="Radius (px)"
                    value={currentChar.radius}
                    onChange={(e) =>
                      setCurrentChar({
                        ...currentChar,
                        radius: parseFloat(e.target.value),
                      })
                    }
                  />
                </div>
                <Button type="button" onClick={addCharacter} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Character
                </Button>
              </div>

              {formData.characters.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2">
                    Characters Added ({formData.characters.length}):
                  </h3>
                  <div className="space-y-2">
                    {formData.characters.map((char, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div>
                          <p className="font-medium">{char.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Position: ({char.x.toFixed(1)}%, {char.y.toFixed(1)}
                            %) • Radius: {char.radius}px
                          </p>
                          {char.description && (
                            <p className="text-xs text-muted-foreground">
                              {char.description}
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCharacter(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="flex-1">
              {submitting ? "Creating..." : "Create Challenge"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}