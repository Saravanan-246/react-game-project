// src/App.jsx
import React, { useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/cannon";
import Track from "./components/Track";
import Car from "./components/Car";
import CameraController from "./components/CameraController";
import "./App.css";

export default function App() {
  const carRef = useRef();
  const [chaseStarted, setChaseStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [enemies, setEnemies] = useState([]);

  // Collect AI traffic from Track
  const handleEnemiesReady = (enemyRefs) => {
    setEnemies(enemyRefs);
  };

  return (
    <div className="app-container">
      <Canvas
        shadows
        camera={{ position: [0, 10, 25], fov: 60 }}
        style={{
          background: "linear-gradient(180deg, #fff7e6, #ffd966)", // ☀️ Sunny gradient
        }}
      >
        {/* Sunlight Setup */}
        <ambientLight intensity={0.8} color="#fff4cc" />
        <directionalLight
          position={[20, 50, 20]}
          intensity={1.5}
          color="#ffe4b5"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        {/* Physics World */}
        <Physics>
          <Track onEnemiesReady={handleEnemiesReady} />
          <Car
            ref={carRef}
            chaseStarted={chaseStarted}
            enemies={enemies}
            setScore={setScore}
          />
        </Physics>

        {/* Camera Follow */}
        <CameraController targetRef={carRef} />
      </Canvas>

      {/* UI Overlay */}
      <div className="ui-overlay">
        {!chaseStarted ? (
          <button
            className="start-button"
            onClick={() => setChaseStarted(true)}
          >
            Start Driving ☀️🚗
          </button>
        ) : (
          <div className="driving-indicator">
            🌞 Driving | Score: {score}
          </div>
        )}
      </div>
    </div>
  );
}
