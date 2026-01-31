import { useFrame, useLoader } from "@react-three/fiber";
import { useEffect, useRef, useMemo, forwardRef, useImperativeHandle, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const Car = forwardRef(({ chaseStarted, enemies, setScore }, ref) => {
  const gltf = useLoader(GLTFLoader, "/bmw_m4_adro_bodykit.glb");

  const carRef = useRef();
  const bullets = useRef([]);
  const [bulletMeshes, setBulletMeshes] = useState([]);

  const speed = useRef(0);
  const steering = useRef(0);
  const keys = useRef({});
  const cooldown = useRef(0);

  const forwardVec = useMemo(() => new THREE.Vector3(0, 0, -1), []);

  useImperativeHandle(ref, () => carRef.current);

  // Handle keyboard inputs
  useEffect(() => {
    const down = (e) => (keys.current[e.key.toLowerCase()] = true);
    const up = (e) => (keys.current[e.key.toLowerCase()] = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame((_, delta) => {
    const car = carRef.current;
    if (!car || !chaseStarted) return;

    // --- Speed Control ---
    if (keys.current["w"]) speed.current += 0.05;
    else if (keys.current["s"]) speed.current -= speed.current > 0.5 ? 0.15 : 0.03;
    else speed.current *= 0.96;

    speed.current = THREE.MathUtils.clamp(speed.current, -2, 5);

    // --- Smooth Steering ---
    const speedFactor = Math.min(1, Math.abs(speed.current) / 5);
    const maxSteer = THREE.MathUtils.lerp(Math.PI / 4, Math.PI / 20, speedFactor);

    const steerInput = (keys.current["a"] ? 1 : 0) - (keys.current["d"] ? 1 : 0);
    const targetSteer = steerInput * maxSteer;

    steering.current = THREE.MathUtils.lerp(steering.current, targetSteer, delta * 5);

    // --- Apply Car Movement ---
    car.rotation.y += (speed.current / 5) * Math.tan(steering.current) * 0.05;

    forwardVec.set(0, 0, -1).applyEuler(car.rotation);
    car.position.addScaledVector(forwardVec, speed.current * 0.1);

    // --- Keep in Lane ---
    car.position.x = THREE.MathUtils.clamp(car.position.x, -50 + 1, 50 - 1);

    // --- Fire Bullet ---
    cooldown.current -= delta;
    if (keys.current["f"] && cooldown.current <= 0) {
      const bulletPos = car.position.clone().add(forwardVec.clone().multiplyScalar(2));
      bullets.current.push({
        pos: bulletPos,
        dir: forwardVec.clone().normalize(),
        id: Date.now() + Math.random(),
      });
      cooldown.current = 0.3; // 300ms cooldown
    }

    // --- Update Bullets ---
    const newBullets = [];
    const visuals = [];

    bullets.current.forEach((b) => {
      b.pos.add(b.dir.clone().multiplyScalar(1));

      let hit = false;

      // Collision with enemies
      enemies.forEach((enemy) => {
        if (enemy && enemy.visible && b.pos.distanceTo(enemy.position) < 2) {
          enemy.visible = false;
          setScore((s) => s + 1);
          hit = true;
        }
      });

      if (!hit && b.pos.length() < 300) {
        newBullets.push(b);
        visuals.push(
          <mesh key={b.id} position={b.pos}>
            <sphereGeometry args={[0.3]} />
            <meshStandardMaterial color="#ff0000" emissive="#ff0000" />
          </mesh>
        );
      }
    });

    bullets.current = newBullets;
    setBulletMeshes(visuals);
  });

  if (!gltf) return null;

  return (
    <>
      <primitive ref={carRef} object={gltf.scene} position={[0, 0.5, 0]} scale={1.5} />
      {bulletMeshes}
    </>
  );
});

export default Car;
