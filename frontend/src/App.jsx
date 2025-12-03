// src/App.jsx
import "./App.css";
import { useState, useRef, useEffect } from "react";
import { Card } from "./components/ui/card";
import { Button } from "./components/ui/button";
import { Badge } from "./components/ui/badge";
import { GameTimer } from "./components/GameTimer";
import { CharacterToFind } from "./components/CharacterToFind";
import { VictoryDialog } from "./components/VictoryDialog";
import { UsernameDialog } from "./components/UsernameDialog";
import { Leaderboard } from "./components/Leaderboard";
import { GameAlert } from "./components/GameAlert";
import { ChallengeList } from "./components/ChallengeList";
import { AdminLogin } from "./components/AdminLogin";
import { AdminPanel } from "./components/AdminPanel";
import { Play, RotateCcw, Home, Shield } from "lucide-react";
import { SelectRadix } from "./components/SelectRadix";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select";
import { initializeDevice, challengeApi, gameApi, adminApi } from "./api";

function App() {
  const imgRef = useRef(null);
  const [view, setView] = useState("challenges"); // challenges, game, admin-login, admin-panel, admin-setup
  const [challenge, setChallenge] = useState(null);
  const [characters, setCharacters] = useState([]);
  const [clickPos, setClickPos] = useState(null);
  const [foundCharacters, setFoundCharacters] = useState(new Set());
  const [username, setUsername] = useState(
    localStorage.getItem("username") || null
  );
  const [imageDimensions, setImageDimensions] = useState({
    width: 0,
    height: 0,
  });

  const [gameStarted, setGameStarted] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [showVictory, setShowVictory] = useState(false);
  const [showUsernameDialog, setShowUsernameDialog] = useState(false);
  const [potentialCharacter, setPotentialCharacter] = useState(null);
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      await initializeDevice();
      
      // If admin is logged in, go to admin panel
      if (adminApi.isLoggedIn()) {
        setView("admin-panel");
      }
    };
    console.log("initializing device");

    init();
  }, []);

  // Auto-dismiss alert after 2 seconds
  useEffect(() => {
    if (alert) {
      const timer = setTimeout(() => {
        setAlert(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [alert]);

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
    console.log("challenge changed, updating image dimensions");
    return () => window.removeEventListener("resize", updateImageDimensions);
  }, [challenge]);

  useEffect(() => {
    if (
      foundCharacters.size === characters.length &&
      characters.length > 0 &&
      gameStarted
    ) {
      setGameStarted(false);
      if (!username) {
        setShowUsernameDialog(true);
      } else {
        saveScore(username);
      }
    }
    console.log("foundCharacters or gameStarted changed");
  }, [foundCharacters, gameStarted, username, characters]);

  // Add a button to access admin setup from anywhere
   const handleAdminAccess = () => {
    if (adminApi.isLoggedIn()) {
      setView("admin-panel");
    } else {
      setView("admin-login");
    }
  };  

  const handleSelectChallenge = async (challengeId) => {
    try {
      setLoading(true);
      const data = await challengeApi.getById(challengeId);
      setChallenge(data);
      setCharacters(data.characters);
      setView("game");
    } catch (err) {
      alert("Failed to load challenge: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveScore = async (playerName) => {
    try {
      await gameApi.submitScore(sessionId, playerName);
      setShowVictory(true);
    } catch (error) {
      console.error("Error saving score:", error);
      setShowVictory(true);
    }
  };

  const handleUsernameSubmit = (name) => {
    setUsername(name);
    localStorage.setItem("username", name);
    setShowUsernameDialog(false);
    saveScore(name);
  };

  const handleSelect = async (id) => {
    if (!id) return;

    try {
      // Calculate percentage coordinates
      const clickXPercent = (clickPos.x / imageDimensions.width) * 100;
      const clickYPercent = (clickPos.y / imageDimensions.height) * 100;

      const response = await gameApi.verifyClick(
        sessionId,
        id,
        clickXPercent,
        clickYPercent
      );

      if (response.correct) {
        setAlert({
          type: "correct",
          character: response.character.name,
        });

        // Store full character object with percentage positions
        setFoundCharacters((prev) => {
          const newSet = new Set([...prev]);
          newSet.add(response.character);
          return newSet;
        });

        if (response.gameCompleted) {
          setGameStarted(false);
          if (!username) {
            setShowUsernameDialog(true);
          } else {
            saveScore(username);
          }
        }
      } else {
        setAlert({ type: "wrong" });
      }
    } catch (error) {
      console.error("Error verifying click:", error);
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

    // Show character selector
    const unfoundCharacters = characters.filter(
      (c) => !Array.from(foundCharacters).some((f) => f.id === c.id)
    );

    if (unfoundCharacters.length > 0) {
      setPotentialCharacter(unfoundCharacters[0]);
    }
  };

  const handleStartGame = async () => {
    try {
      setLoading(true);
      const session = await gameApi.startSession(challenge.id);
      setSessionId(session.sessionId);
      setGameStarted(true);
      setFoundCharacters(new Set());
      setGameTime(0);
      setShowVictory(false);
    } catch (err) {
      alert("Failed to start game: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetGame = () => {
    setGameStarted(false);
    setFoundCharacters(new Set());
    setGameTime(0);
    setShowVictory(false);
    setSessionId(null);
  };

  const handleCloseVictory = () => {
    setShowVictory(false);
  };

  const handleBackToChallenges = () => {
    handleResetGame();
    setChallenge(null);
    setCharacters([]);
    setView("challenges");
  };

  const handleAdminLogin = () => {
    setView("admin-panel");
  };

  const handleAdminLogout = () => {
    setView("challenges");
  };

  const handleAdminSetupComplete = () => {
    setView("admin-panel");
  };



  if (view === "admin-login") {
    return (
      <AdminLogin
        onLogin={handleAdminLogin}
        onBack={() => setView("challenges")}
      />
    );
  }

  if (view === "admin-panel") {
    return <AdminPanel onLogout={handleAdminLogout} />;
  }

  // Update the admin button in challenges view
  if (view === "challenges") {
    return (
      <div>
        <div className="fixed top-4 right-4 z-50">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAdminAccess} // Changed this
          >
            <Shield className="h-4 w-4 mr-2" />
            Admin
          </Button>
        </div>
        <ChallengeList onSelectChallenge={handleSelectChallenge} />
      </div>
    );
  }
  if (view === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 p-4 flex items-center justify-center">
        <Card className="p-6">
          <p className="text-muted-foreground">Loading...</p>
        </Card>
      </div>
    );
  }

  // Game view
  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 p-4 flex items-center justify-center">
        <Card className="p-6">
          <p className="text-muted-foreground">Loading...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 p-4 md:p-8">
      {alert && (
        <GameAlert
          type={alert.type}
          character={alert.character}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="text-center flex-1">
            <h1 className="text-red-600 text-3xl font-bold">
              {challenge.title}
            </h1>
            {challenge.description && (
              <p className="text-muted-foreground">{challenge.description}</p>
            )}
          </div>
          <Button
            variant="outline"
            onClick={handleBackToChallenges}
            disabled={loading}
          >
            <Home className="h-4 w-4 mr-2" />
            Challenges
          </Button>
        </div>

        <div className="flex justify-center gap-4">
          {!gameStarted && foundCharacters.size === 0 ? (
            <Button onClick={handleStartGame} size="lg" disabled={loading}>
              <Play className="h-5 w-5 mr-2" />
              {loading ? "Starting..." : "Start Game"}
            </Button>
          ) : (
            <Button
              onClick={handleResetGame}
              variant="outline"
              size="lg"
              disabled={loading}
            >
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
                  src={challengeApi.getImageUrl(challenge.id)}
                  alt={challenge.title}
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
                      zIndex: 50,
                    }}
                    id="character-dropdown"
                  >
                    <Select onValueChange={handleSelect}>
                      <SelectTrigger className="w-[200px] bg-white">
                        <SelectValue placeholder="Select character" />
                      </SelectTrigger>
                      <SelectContent>
                        {characters
                          .filter(
                            (char) =>
                              !Array.from(foundCharacters).some(
                                (f) => f.id === char.id
                              )
                          )
                          .map((char) => (
                            <SelectItem key={char.id} value={char.id}>
                              {char.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {gameStarted &&
                  imageDimensions.width > 0 &&
                  Array.from(foundCharacters).map((foundChar) => {
                    // Calculate position from percentages
                    const charX = (foundChar.x / 100) * imageDimensions.width;
                    const charY = (foundChar.y / 100) * imageDimensions.height;

                    // Scale radius proportionally
                    const scaledRadius =
                      foundChar.radius *
                      (imageDimensions.width / challenge.imageWidth);

                    return (
                      <div
                        key={foundChar.id}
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
            <Card className="p-4">
              <h3 className="mb-3">Find These Characters:</h3>
              <div className="space-y-2">
                {characters.map((character) => (
                  <CharacterToFind
                    key={character.id}
                    name={character.name}
                    found={Array.from(foundCharacters).some(
                      (f) => f.id === character.id
                    )}
                    description={character.description}
                  />
                ))}
              </div>
            </Card>

            {challenge && <Leaderboard challengeId={challenge.id} />}

            <Card className="p-4 bg-blue-50 border-blue-200">
              <h3 className="text-sm mb-2">How to Play:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Click "Start Game" to begin</li>
                <li>• Click on characters when you find them</li>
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

// function App() {
//   const imgRef = useRef(null);

//   const [clickPos, setClickPos] = useState(null);
//   const [foundCharacters, setFoundCharacters] = useState(new Set());
//   const [imageDimensions, setImageDimensions] = useState({
//     width: 0,
//     height: 0,
//   });

//   const [gameStarted, setGameStarted] = useState(false);
//   const [gameTime, setGameTime] = useState(0);
//   const [showVictory, setShowVictory] = useState(false);
//   const [potentialCharacter, setPotentialCharacter] = useState(false);
//   const [alert, setAlert] = useState(null);
//   const [showUsernameDialog, setShowUsernameDialog] = useState(false);
//   const [leaderboardKey, setLeaderboardKey] = useState(0);
//   const [username, setUsername] = useState(null);
//   const [localScores, setLocalScores] = useState([]);

//   const ORIGINAL_IMAGE_WIDTH = 800;
//   const ORIGINAL_IMAGE_HEIGHT = 450;

//   const exampleImage = "/challenges/1.jpg";

//   useEffect(() => {
//     const updateImageDimensions = () => {
//       if (imgRef.current) {
//         setImageDimensions({
//           width: imgRef.current.clientWidth,
//           height: imgRef.current.clientHeight,
//         });
//       }
//     };

//     updateImageDimensions();
//     window.addEventListener("resize", updateImageDimensions);
//     return () => window.removeEventListener("resize", updateImageDimensions);
//   }, []);

//   useEffect(() => {
//     if (foundCharacters.size === characters.length && gameStarted) {
//       setGameStarted(false);
//       if (!username) {
//         setShowUsernameDialog(true);
//       } else {
//         saveScore(username);
//       }
//     }
//   }, [foundCharacters, gameStarted, username]);

//   useEffect(() => {
//     if (alert) {
//       const timer = setTimeout(() => {
//         setAlert(null);
//       }, 2000);
//       return () => clearTimeout(timer);
//     }
//   }, [alert]);

//   const saveScore = async (playerName) => {
//     const scoreData = {
//       username: playerName,
//       time: gameTime,
//       date: new Date().toISOString(),
//       id: `${playerName}-${Date.now()}`,
//     };

//     // Try to save to persistent storage if available
//     if (typeof window !== "undefined" && window.storage) {
//       try {
//         await window.storage.set(
//           `score:${scoreData.id}`,
//           JSON.stringify(scoreData),
//           true
//         );
//       } catch (error) {
//         console.error("Error saving to persistent storage:", error);
//       }
//     }

//     // Always save to local state as fallback
//     setLocalScores((prev) => [...prev, scoreData]);
//     setShowVictory(true);
//   };

//   const handleUsernameSubmit = (name) => {
//     setUsername(name);
//     setShowUsernameDialog(false);
//     saveScore(name);
//   };

//   const handleSelect = (id) => {
//     if (!id) return;

//     if (potentialCharacter.id === id) {
//       setAlert({ type: "correct", character: potentialCharacter.name });
//       setFoundCharacters((prev) => new Set([...prev, potentialCharacter.id]));
//     } else {
//       setAlert({ type: "wrong" });
//     }
//     setClickPos(null);
//     setPotentialCharacter(null);
//   };

//   const handleImageClick = (e) => {
//     if (!gameStarted) return;
//     if (potentialCharacter) return;

//     const rect = e.currentTarget.getBoundingClientRect();

//     const clickX = e.clientX - rect.left;
//     const clickY = e.clientY - rect.top;

//     setClickPos({ x: clickX, y: clickY });

//     const foundCharacter = characters.find((character) => {
//       if (foundCharacters.has(character.id)) return false;

//       const charX = (character.x / 100) * imageDimensions.width;
//       const charY = (character.y / 100) * imageDimensions.height;

//       const scaledRadius =
//         character.radius * (imageDimensions.width / ORIGINAL_IMAGE_WIDTH);

//       const distance = Math.sqrt(
//         Math.pow(clickX - charX, 2) + Math.pow(clickY - charY, 2)
//       );
//       return distance <= scaledRadius;
//     });
//     if (foundCharacter) {
//       // setFoundCharacters(new Set([...foundCharacters, foundCharacter.id]));
//       setPotentialCharacter(foundCharacter);
//     }
//   };

//   const handleStartGame = () => {
//     setGameStarted(true);
//     setFoundCharacters(new Set());
//     setGameTime(0);
//     setShowVictory(false);
//   };

//   const handleResetGame = () => {
//     setGameStarted(false);
//     setFoundCharacters(new Set());
//     setGameTime(0);
//     setShowVictory(false);
//   };

//   const handleCloseVictory = () => {
//     setShowVictory(false);
//     handleResetGame();
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-red-50 to-blue-50 p-4 md:p-8">
//       <div className="max-w-7xl mx-auto space-y-6">
//         <div className="text-center">
//           <h1 className="text-red-600">Where's Waldo?</h1>
//           <p className="text-muted-foreground">
//             Find all the characters as fast as you can!
//           </p>
//         </div>
//         {/* alert */}
//         <div className="flex justify-center gap-4">
//           {!gameStarted && foundCharacters.size === 0 ? (
//             <Button onClick={handleStartGame} size="lg">
//               <Play className="h-5 w-5 mr-2" />
//               Start Game
//             </Button>
//           ) : (
//             <Button onClick={handleResetGame} variant="outline" size="lg">
//               <RotateCcw className="h-5 w-5 mr-2" />
//               Reset Game
//             </Button>
//           )}
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
//           <div className="lg:col-span-3">
//             <Card className="p-4">
//               <div
//                 className="relative inline-block select-none w-full"
//                 style={{
//                   cursor: gameStarted ? "crosshair" : "default",
//                 }}
//                 onClick={handleImageClick}
//               >
//                 <img
//                   ref={imgRef}
//                   src={exampleImage}
//                   alt="Where's Waldo scene"
//                   className="w-full h-auto"
//                   draggable={false}
//                   onLoad={() => {
//                     if (imgRef.current) {
//                       setImageDimensions({
//                         width: imgRef.current.offsetWidth,
//                         height: imgRef.current.offsetHeight,
//                       });
//                     }
//                   }}
//                 />
//                 {potentialCharacter && (
//                   <div
//                     style={{
//                       position: "absolute",
//                       top: `${clickPos.y}px`,
//                       left: `${clickPos.x}px`,
//                       transform: "translate(-50%, -50%)",
//                       background: "white",
//                       border: "2px solid black",
//                       padding: "8px",
//                       borderRadius: "6px",
//                     }}
//                     id="character-dropdown"
//                   >
//                     <SelectRadix
//                       characters={characters}
//                       foundCharacters={foundCharacters}
//                       onSelect={handleSelect}
//                     />
//                   </div>
//                 )}

//                 {/* Show found character markers */}
//                 {gameStarted &&
//                   imageDimensions.width > 0 &&
//                   characters.map((character) => {
//                     if (!foundCharacters.has(character.id)) return null;

//                     const charX = (character.x / 100) * imageDimensions.width;
//                     const charY = (character.y / 100) * imageDimensions.height;
//                     const scaledRadius =
//                       character.radius *
//                       (imageDimensions.width / ORIGINAL_IMAGE_WIDTH);

//                     return (
//                       <div
//                         key={character.id}
//                         className="absolute border-4 border-green-500 rounded-full bg-green-500/20 pointer-events-none"
//                         style={{
//                           left: charX,
//                           top: charY,
//                           width: scaledRadius * 2,
//                           height: scaledRadius * 2,
//                           transform: "translate(-50%, -50%)",
//                         }}
//                       />
//                     );
//                   })}
//                 {!gameStarted && foundCharacters.size === 0 && (
//                   <div className="absolute inset-0 bg-black/20 flex items-center justify-center rounded">
//                     <Card className="p-6 text-center">
//                       <h2 className="mb-2">Ready to play?</h2>
//                       <p className="text-muted-foreground">
//                         Click "Start Game" to begin!
//                       </p>
//                     </Card>
//                   </div>
//                 )}
//               </div>
//             </Card>
//           </div>
//           <div className="lg:col-span-1 space-y-4">
//             {/* Timer and Score */}
//             <Card className="p-4">
//               <div className="space-y-4">
//                 <div>
//                   <div className="text-sm text-muted-foreground mb-1">Time</div>
//                   <GameTimer
//                     isRunning={gameStarted}
//                     onTick={setGameTime}
//                     reset={!gameStarted && foundCharacters.size === 0}
//                   />
//                 </div>
//                 <div>
//                   <div className="text-sm text-muted-foreground mb-2">
//                     Progress
//                   </div>
//                   <Badge variant="default" className="text-lg">
//                     {foundCharacters.size} / {characters.length}
//                   </Badge>
//                 </div>
//               </div>
//             </Card>
//             {alert && (
//               <GameAlert
//                 type={alert.type}
//                 character={alert.character}
//                 onClose={() => setAlert(null)}
//               />
//             )}

//             {/* Characters to Find */}
//             <Card className="p-4">
//               <h3 className="mb-3">Find These Characters:</h3>
//               <div className="space-y-2">
//                 {characters.map((character) => (
//                   <CharacterToFind
//                     key={character.id}
//                     name={character.name}
//                     found={foundCharacters.has(character.id)}
//                     description={character.description}
//                   />
//                 ))}
//               </div>
//             </Card>

//             {/* Leaderboard */}
//             <Leaderboard key={leaderboardKey} />

//             {/* Instructions */}
//             <Card className="p-4 bg-blue-50 border-blue-200">
//               <h3 className="text-sm mb-2">How to Play:</h3>
//               <ul className="text-sm text-muted-foreground space-y-1">
//                 <li>• Click "Start Game" to begin</li>
//                 <li>• Click on characters when you find them</li>
//                 <li>• Use the hint icons for help</li>
//                 <li>• Find all characters as fast as you can!</li>
//               </ul>
//             </Card>
//           </div>
//         </div>
//       </div>

//       <UsernameDialog
//         open={showUsernameDialog}
//         onSubmit={handleUsernameSubmit}
//       />

//       <VictoryDialog
//         open={showVictory}
//         timeInSeconds={gameTime}
//         onPlayAgain={handleStartGame}
//         onClose={handleCloseVictory}
//         username={username}
//       />
//     </div>
//   );
// }

// export default App;
