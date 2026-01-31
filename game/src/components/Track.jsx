import React, { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, ContactShadows, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

export default function Track({ onEnemiesReady }) {
  const trainRef = useRef();
  const birdRef = useRef();
  const planeRef = useRef();
  const trafficRefs = useRef([]);

  const birdPositions = useMemo(() => {
    return [...Array(8)].map((_, i) => ({
      x: Math.sin(i * 1.2) * 12,
      y: 0,
      z: Math.cos(i * 1.2) * 12,
    }));
  }, []);

  useEffect(() => {
    if (onEnemiesReady) {
      onEnemiesReady(trafficRefs.current);
    }
  }, [onEnemiesReady]);

  useFrame((_, delta) => {
    if (trainRef.current) {
      trainRef.current.position.x += delta * 5;
      if (trainRef.current.position.x > 25) trainRef.current.position.x = -25;
    }

    if (birdRef.current) {
      birdRef.current.rotation.y += delta * 0.25;
    }

    if (planeRef.current) {
      planeRef.current.position.x += delta * 15;
      if (planeRef.current.position.x > 60) planeRef.current.position.x = -60;
    }

    trafficRefs.current.forEach((car, idx) => {
      if (!car) return;
      if (!car.visible) {
        car.respawnTimer = (car.respawnTimer || 4) - delta;
        if (car.respawnTimer <= 0) {
          car.visible = true;
          car.position.z = -300;
          car.respawnTimer = null;
        }
        return;
      }

      car.position.z += delta * (3 + (idx % 3));
      if (car.position.z > 300) car.position.z = -300;
    });
  });

  return (
    <>
      {/* Sunny Environment */}
      <Environment preset="sunset" background />
      <ContactShadows position={[0, 0, 0]} opacity={0.15} blur={4} scale={150} color="#ffe4b5" />
      <fog attach="fog" args={["#fff1cc", 70, 350]} />

      {/* Multi-lane Highway */}
      <group position={[0, 0.02, 0]}>
        {/* Main Road */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[12, 600, 0.2]} />
          <meshStandardMaterial color="#f5d77b" roughness={0.3} metalness={0.1} />
        </mesh>

        {/* Lanes */}
        {[...Array(60)].map((_, i) => (
          <mesh key={`lane-${i}`} position={[0, 0.11, -290 + i * 10]}>
            <boxGeometry args={[0.3, 0.2, 2]} />
            <meshStandardMaterial color="#fff8e1" emissive="#fff6c1" emissiveIntensity={0.5} />
          </mesh>
        ))}

        {/* Side Rails with Glow */}
        <mesh position={[-6.2, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.4, 600, 0.2]} />
          <meshStandardMaterial color="#ffd966" emissive="#ffd966" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[6.2, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[0.4, 600, 0.2]} />
          <meshStandardMaterial color="#ffd966" emissive="#ffd966" emissiveIntensity={0.3} />
        </mesh>
      </group>

      {/* Traffic Cars */}
      {[...Array(12)].map((_, i) => {
        const laneOffset = [-3, 0, 3][i % 3];
        const zPos = -250 + i * 50;
        return (
          <mesh
            key={`car-${i}`}
            ref={(el) => (trafficRefs.current[i] = el)}
            position={[laneOffset, 0.6, zPos]}
          >
            <boxGeometry args={[1.6, 1, 3]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#ffbb66" : "#66ccff"} />
          </mesh>
        );
      })}

      {/* Buildings: Skyscrapers + Small Shops */}
      {[...Array(50)].map((_, i) => {
        const z = -280 + i * 12;
        const side = Math.random() > 0.5 ? -18 : 18;
        const isTall = Math.random() > 0.4;
        const height = isTall ? 20 + Math.random() * 25 : 6 + Math.random() * 8;

        return (
          <group key={`building-${i}`}>
            <mesh position={[side, height / 2, z]}>
              <boxGeometry args={[6, height, 6]} />
              <meshStandardMaterial
                color={`hsl(${35 + Math.random() * 15}, 70%, ${isTall ? 85 : 75}%)`}
                metalness={0.15}
                roughness={0.5}
                transparent
                opacity={0.95}
              />
            </mesh>

            {/* Daytime Window Glow */}
            <Float floatIntensity={0.4} speed={1 + Math.random() * 0.5}>
              <mesh position={[side + (side > 0 ? -4 : 4), height - 3, z]}>
                <planeGeometry args={[3, 2]} />
                <meshStandardMaterial
                  color="#ffe8a3"
                  emissive="#fff1b2"
                  emissiveIntensity={0.9}
                />
              </mesh>
            </Float>
          </group>
        );
      })}

      {/* Train */}
      <group ref={trainRef} position={[-25, 8, 0]}>
        <mesh>
          <boxGeometry args={[4, 1, 2]} />
          <meshStandardMaterial color="#ff8866" />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <boxGeometry args={[30, 0.3, 3]} />
          <meshStandardMaterial color="#999" />
        </mesh>
      </group>

      {/* Birds */}
      <group ref={birdRef} position={[0, 20, 0]}>
        {birdPositions.map((pos, i) => (
          <mesh key={i} position={[pos.x, pos.y, pos.z]}>
            <sphereGeometry args={[0.2]} />
            <meshStandardMaterial color="#fff8dc" />
          </mesh>
        ))}
      </group>

      {/* Plane */}
      <mesh ref={planeRef} position={[-60, 25, 0]}>
        <boxGeometry args={[5, 1, 3]} />
        <meshStandardMaterial color="#fff099" />
      </mesh>

      {/* Waterfall / Decorative Sparkles */}
      <group position={[-30, 5, -300]}>
        <mesh>
          <planeGeometry args={[10, 15]} />
          <meshStandardMaterial color="#aeefff" transparent opacity={0.4} />
        </mesh>
        <Sparkles
          count={50}
          scale={[10, 15, 1]}
          size={3}
          color="#ffeaa7"
          speed={0.4}
          opacity={0.7}
        />
      </group>
    </>
  );
}
