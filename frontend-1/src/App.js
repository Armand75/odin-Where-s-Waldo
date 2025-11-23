import "./App.css";
import { useState, useRef, useEffect } from "react";
import { characters } from "./characters";
import { Card } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Badge } from "./components/ui/badge";
import { GameTimer } from "./components/GameTimer";
import { CharacterToFind } from "./components/CharacterToFind";
import { ClickFeedback } from "./components/ClickFeedback";
import { VictoryDialog } from "./components/VictoryDialog";
import { Play, RotateCcw } from "lucide-react";

function App() {
  const imgRef = useRef(null);
  const [clickPos, setClickPos] = useState(null);
  const [foundCharacters, setFoundCharacters] = useState(new Set());
  const [username, setUsername] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });

  const [gameStarted, setGameStarted] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [showVictory, setShowVictory] = useState(false);
  const [potentialCharacter, setPotentialCharacter] = useState(false);

  const ORIGINAL_IMAGE_WIDTH = 800;
  const ORIGINAL_IMAGE_HEIGHT = 450;

  const exampleImage = "/challenges/1.jpg";

  useEffect(() => {
    const updateImageDimensions = () => {
      if (imgRef.current) {
        setImageDimensions({
          width: imgRef.current.clientWidth,
          height: imgRef.current.clientHeight,
        });
      }
    };

    updateImageDimensions();
    window.addEventListener("resize", updateImageDimensions);
    return () => window.removeEventListener("resize", updateImageDimensions);
  }, []);

  useEffect(() => {
    if (foundCharacters.size === characters.length && gameStarted) {
      setShowVictory(true);
      setGameStarted(false);
    }
  }, [foundCharacters, gameStarted]);

  const handleSelect = (id) => {
    if (!id) return;
    console.log("Potential character", potentialCharacter, "ID", id);

    if (potentialCharacter.id === id) {
      alert(`✔ Correct! You found ${potentialCharacter.name}`);
      setFoundCharacters((prev)  => new Set([...prev, potentialCharacter.id]));
      console.log("Found characters:", foundCharacters);
    } else {
      alert("❌ Wrong spot");
    }
    setClickPos(null);
    setPotentialCharacter(null);
  };

  const handleImageClick = (e) => {
    if (!gameStarted) return;
    if (potentialCharacter) return;

    const rect = e.currentTarget.getBoundingClientRect();

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    setClickPos({ x: clickX, y: clickY });

    const foundCharacter = characters.find((character) => {
      if (foundCharacters.has(character.id)) return false;

      const charX = (character.x / 100) * imageDimensions.width;
      const charY = (character.y / 100) * imageDimensions.height;

      const scaledRadius =
        character.radius * (imageDimensions.width / ORIGINAL_IMAGE_WIDTH);
      console.log("Scaled Radius:", scaledRadius);

      const distance = Math.sqrt(
        Math.pow(clickX - charX, 2) + Math.pow(clickY - charY, 2)
      );
      return distance <= scaledRadius;
    });
    if (foundCharacter) {
      // setFoundCharacters(new Set([...foundCharacters, foundCharacter.id]));
      setPotentialCharacter(foundCharacter);
    }
  };

  const handleStartGame = () => {
    setGameStarted(true);
    setFoundCharacters(new Set());
    setGameTime(0);
    setShowVictory(false);
  };

  const handleResetGame = () => {
    setGameStarted(false);
    setFoundCharacters(new Set());
    setGameTime(0);
    setShowVictory(false);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-red-600">Where's Waldo?</h1>
          <p className="text-muted-foreground">
            Find all the characters as fast as you can!
          </p>
        </div>

        <div className="flex justify-center gap-4">
          {!gameStarted && foundCharacters.size === 0 ? (
            <Button onClick={handleStartGame} size="lg">
              <Play className="h-5 w-5 mr-2" />
              Start Game
            </Button>
          ) : (
            <Button onClick={handleResetGame} variant="outline" size="lg">
              <RotateCcw className="h-5 w-5 mr-2" />
              Reset Game
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Card className="p-4">
              <div
                className="relative inline-block select-none w-full"
                style={{
                  cursor: gameStarted ? "crosshair" : "default",
                }}
                onClick={handleImageClick}
              >
                <img
                  ref={imgRef}
                  src={exampleImage}
                  alt="Where's Waldo scene"
                  className="w-full h-auto"
                  draggable={false}
                  onLoad={() => {
                    if (imgRef.current) {
                      setImageDimensions({
                        width: imgRef.current.offsetWidth,
                        height: imgRef.current.offsetHeight,
                      });
                    }
                  }}
                />
                {potentialCharacter && (
                  <div
                    style={{
                      position: "absolute",
                      top: `${clickPos.y}px`,
                      left: `${clickPos.x}px`,
                      transform: "translate(-50%, -50%)",
                      background: "white",
                      border: "2px solid black",
                      padding: "8px",
                      borderRadius: "6px",
                    }}
                    id="character-dropdown"
                  >
                    <select onChange={(e) => handleSelect(e.target.value)}>
                      <option value="">Select character</option>
                      {characters
                        .filter((char) => !foundCharacters.has(char.id))
                        .map((char) => (
                          <option key={char.id} value={char.id}>
                            {char.name}
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                {/* Show found character markers */}
                {gameStarted &&
                  imageDimensions.width > 0 &&
                  characters.map((character) => {
                    if (!foundCharacters.has(character.id)) return null;

                    const charX = (character.x / 100) * imageDimensions.width;
                    const charY = (character.y / 100) * imageDimensions.height;
                    const scaledRadius =
                      character.radius *
                      (imageDimensions.width / ORIGINAL_IMAGE_WIDTH);

                    return (
                      <div
                        key={character.id}
                        className="absolute border-4 border-green-500 rounded-full bg-green-500/20 pointer-events-none"
                        style={{
                          left: charX,
                          top: charY,
                          width: scaledRadius * 2,
                          height: scaledRadius * 2,
                          transform: "translate(-50%, -50%)",
                        }}
                      />
                    );
                  })}
                {!gameStarted && foundCharacters.size === 0 && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center rounded">
                    <Card className="p-6 text-center">
                      <h2 className="mb-2">Ready to play?</h2>
                      <p className="text-muted-foreground">
                        Click "Start Game" to begin!
                      </p>
                    </Card>
                  </div>
                )}
              </div>
            </Card>
          </div>
          <div className="lg:col-span-1 space-y-4">
            {/* Timer and Score */}
            <Card className="p-4">
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Time</div>
                  <GameTimer
                    isRunning={gameStarted}
                    onTick={setGameTime}
                    reset={!gameStarted && foundCharacters.size === 0}
                  />
                </div>
                <div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Progress
                  </div>
                  <Badge variant="default" className="text-lg">
                    {foundCharacters.size} / {characters.length}
                  </Badge>
                </div>
              </div>
            </Card>

            {/* Characters to Find */}
            <Card className="p-4">
              <h3 className="mb-3">Find These Characters:</h3>
              <div className="space-y-2">
                {characters.map((character) => (
                  <CharacterToFind
                    key={character.id}
                    name={character.name}
                    found={foundCharacters.has(character.id)}
                    description={character.description}
                  />
                ))}
              </div>
            </Card>

            {/* Instructions */}
            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="text-sm mb-2">How to Play:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Click "Start Game" to begin</li>
                <li>• Click on characters when you find them</li>
                <li>• Use the hint icons for help</li>
                <li>• Find all characters as fast as you can!</li>
              </ul>
            </Card>
          </div>
        </div>
      </div>

      <VictoryDialog
        open={showVictory}
        timeInSeconds={gameTime}
        onPlayAgain={handleStartGame}
      />
    </div>
  );
}

export default App;
