import "./App.css";
import { useState, useRef, useEffect } from "react";
import { characters } from "./characters";
import { Card } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Badge } from "./components/ui/badge";
import { GameTimer } from "./components/GameTimer";
import { CharacterToFind } from "./components/CharacterToFind";
import { VictoryDialog } from "./components/VictoryDialog";
import { Play, RotateCcw } from "lucide-react";
import { SelectRadix } from "./components/SelectRadix";
import { GameAlert } from "./components/GameAlert";
import { UsernameDialog } from "./components/UsernameDialog";
import { Leaderboard } from "./components/Leaderboard";

function App() {
  const imgRef = useRef(null);

  const [clickPos, setClickPos] = useState(null);
  const [foundCharacters, setFoundCharacters] = useState(new Set());
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });

  const [gameStarted, setGameStarted] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [showVictory, setShowVictory] = useState(false);
  const [potentialCharacter, setPotentialCharacter] = useState(false);
  const [alert, setAlert] = useState(null);
  const [showUsernameDialog, setShowUsernameDialog] = useState(false);
  const [leaderboardKey, setLeaderboardKey] = useState(0);
  const [username, setUsername] = useState(null);
  const [localScores, setLocalScores] = useState([]);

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
      setGameStarted(false);
      if (!username) {
        setShowUsernameDialog(true);
      } else {
        saveScore(username);
      }
    }
  }, [foundCharacters, gameStarted, username]);

  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

  const saveScore = async (playerName) => {
    const scoreData = {
      username: playerName,
      time: gameTime,
      date: new Date().toISOString(),
      id: `${playerName}-${Date.now()}`,
    };

    // Try to save to persistent storage if available
    if (typeof window !== "undefined" && window.storage) {
      try {
        await window.storage.set(
          `score:${scoreData.id}`,
          JSON.stringify(scoreData),
          true
        );
      } catch (error) {
        console.error("Error saving to persistent storage:", error);
      }
    }

    // Always save to local state as fallback
    setLocalScores((prev) => [...prev, scoreData]);
    setShowVictory(true);
  };

  const handleUsernameSubmit = (name) => {
    setUsername(name);
    setShowUsernameDialog(false);
    saveScore(name);
  };

  const handleSelect = (id) => {
    if (!id) return;

    if (potentialCharacter.id === id) {
      setAlert({ type: "correct", character: potentialCharacter.name });
      setFoundCharacters((prev) => new Set([...prev, potentialCharacter.id]));
    } else {
      setAlert({ type: "wrong" });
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

  const handleCloseVictory = () => {
    setShowVictory(false);
    handleResetGame();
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
        {/* alert */}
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
                    <SelectRadix
                      characters={characters}
                      foundCharacters={foundCharacters}
                      onSelect={handleSelect}
                    />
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
            {alert && (
              <GameAlert
                type={alert.type}
                character={alert.character}
                onClose={() => setAlert(null)}
              />
            )}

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

            {/* Leaderboard */}
            <Leaderboard key={leaderboardKey} />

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

      <UsernameDialog
        open={showUsernameDialog}
        onSubmit={handleUsernameSubmit}
      />

      <VictoryDialog
        open={showVictory}
        timeInSeconds={gameTime}
        onPlayAgain={handleStartGame}
        onClose={handleCloseVictory}
        username={username}
      />
    </div>
  );
}

export default App;
