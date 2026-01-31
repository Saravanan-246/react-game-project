import { useThree, useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";

export default function CameraController({ targetRef }) {
  const { camera, scene } = useThree();
  const [mode, setMode] = useState(1); // 1: Chase, 2: Top-Down, 3: Bonnet

  const currentLookAt = useRef(new THREE.Vector3());
  const desiredPos = useRef(new THREE.Vector3());
  const lookAtPos = useRef(new THREE.Vector3());

  // Smooth position memory (for laggy follow)
  const smoothedPos = useRef(new THREE.Vector3());
  const smoothedLookAt = useRef(new THREE.Vector3());

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === "c") {
        setMode((prev) => (prev === 3 ? 1 : prev + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useFrame((_, delta) => {
    const car = targetRef?.current || scene.getObjectByName("bmw_car");
    if (!car) return;

    switch (mode) {
      case 1: // Chase view
        desiredPos.current.copy(car.position).add(
          new THREE.Vector3(0, 4, 8).applyQuaternion(car.quaternion)
        );
        lookAtPos.current.copy(car.position);
        break;

      case 2: // Top-down view
        desiredPos.current.set(car.position.x, car.position.y + 20, car.position.z + 0.1);
        lookAtPos.current.copy(car.position);
        break;

      case 3: // Bonnet view
        desiredPos.current.copy(car.position).add(
          new THREE.Vector3(0, 1.5, 1).applyQuaternion(car.quaternion)
        );
        lookAtPos.current.copy(car.position).add(
          new THREE.Vector3(0, 1.5, -5).applyQuaternion(car.quaternion)
        );
        break;

      default:
        break;
    }

    // Smooth interpolation for both position and lookAt
    const positionLerpSpeed = 2; // lower = smoother follow
    const lookAtLerpSpeed = 4;   // camera rotates faster than it moves (natural feel)

    smoothedPos.current.lerp(desiredPos.current, delta * positionLerpSpeed);
    smoothedLookAt.current.lerp(lookAtPos.current, delta * lookAtLerpSpeed);

    camera.position.copy(smoothedPos.current);
    camera.lookAt(smoothedLookAt.current);
  });

  return null;
}
