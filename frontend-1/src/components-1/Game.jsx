import { useState, useRef, useEffect } from "react";
import { characters } from "../characters";

export default function Game() {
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
  useEffect(() => {
    let timer;
    if (gameStarted) {
      timer = setInterval(() => {
        setGameTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [gameStarted]);

  const checkValidSpot = () => {
    const character = characters.find((char) => {
      const dx = clickPos.x - char.x;
      const dy = clickPos.y - char.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      return distance <= char.radius;
    });
    if (character) {
      const alreadyFound = foundCharacters.has(character.id);
      console.log(alreadyFound);
      return !alreadyFound;
    } else {
      return false;
    }
  };

  const handleSelect = (id) => {
    if (!id) return;
    console.log("Potential character", potentialCharacter, "ID", id);

    if (potentialCharacter.id === id) {
      alert(`✔ Correct! You found ${potentialCharacter.name}`);
      setFoundCharacters(new Set([...foundCharacters, potentialCharacter.id]));
    } else {
      alert("❌ Wrong spot");
    }
    setClickPos(null);
    setPotentialCharacter(null);
  };

  const handleClick = (e) => {
    if (!gameStarted) return;

    const rect = e.currentTarget.getBoundingClientRect();

    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    setClickPos({ x: clickX, y: clickY });

    const foundCharacter = characters.find((character) => {
      if (foundCharacters.has(character.id)) return false;

      const charX = (character.x / 100) * imageDimensions.width;
      const charY = (character.y / 100) * imageDimensions.height;

      const scaledRadius = character.radius * (imageDimensions.width / ORIGINAL_IMAGE_WIDTH);

      const distance = Math.sqrt(
        Math.pow(clickX - charX, 2) + Math.pow(clickY - charY, 2)
      );
      return distance <= scaledRadius;
    });
    if(foundCharacter){
      // setFoundCharacters(new Set([...foundCharacters, foundCharacter.id]));
      setPotentialCharacter(foundCharacter);
    }else{
      setPotentialCharacter(null);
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
    <div className="relative">
      <img
        src="/challenges/1.jpg"
        alt="Waldo"
        ref={imgRef}
        onClick={handleClick}
        style={{ width: "100%", cursor: "crosshair" }}
      />

      {potentialCharacter && (
        <div
          style={{
            position: "absolute",
            top: `${clickPos.y}%`,
            left: `${clickPos.x}%`,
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
            {characters.map((char) => (
              <option key={char.id} value={char.id}>
                {char.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {clickPos && (
        <div
          style={{
            position: "absolute",
            top: `${clickPos.y}%`,
            left: `${clickPos.x}%`,
            width: "10px",
            height: "10px",
            background: "red",
            borderRadius: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
      )}
      {foundCharacters.map((id) => {
        const c = characters.find((char) => char.id === id);
        return (
          <div
            key={id}
            style={{
              position: "absolute",
              top: `${c.y}%`,
              left: `${c.x}%`,
              transform: "translate(-50%, -50%)",
              width: "25px",
              height: "25px",
              background: "green",
              borderRadius: "50%",
              border: "3px solid white",
            }}
          />
        );
      })}
      
    </div>
  );
}
