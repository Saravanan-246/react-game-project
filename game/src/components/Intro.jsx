// src/components/Intro.jsx
import { useGLTF } from '@react-three/drei';
import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function Intro({ visible = true, onFinish }) {
  const { scene: originalScene } = useGLTF('/bmw_m4_adro_bodykit.glb');
  const ref = useRef();
  const elapsed = useRef(0);
  const { camera } = useThree();

  const scene = useMemo(() => {
    const cloned = originalScene.clone(true);
    cloned.traverse((child) => {
      if (child.isMesh) {
        child.material = child.material.clone();
        child.material.transparent = true;
        child.material.opacity = 1;
      }
    });
    return cloned;
  }, [originalScene]);

  useEffect(() => {
    if (ref.current) {
      ref.current.position.set(0, 0, 0);
      ref.current.rotation.set(0, Math.PI, 0);
      ref.current.scale.set(1.4, 1.4, 1.4);
    }
    camera.position.set(0, 1.5, 5);
    camera.lookAt(0, 0.5, 0);
  }, [scene, camera]);

  useFrame((_, delta) => {
    if (!ref.current || !visible) return;
    elapsed.current += delta;
    const t = elapsed.current;

    if (t <= 2) {
      const angle = (t / 2) * Math.PI * 2;
      const radius = 4;
      camera.position.x = Math.sin(angle) * radius;
      camera.position.z = Math.cos(angle) * radius;
      camera.position.y = 1.5;
      camera.lookAt(0, 0.5, 0);
    }

    if (t > 2.5) {
      ref.current.traverse((child) => {
        if (child.isMesh) {
          child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, 0, delta * 5);
        }
      });
    }

    if (t > 3) {
      onFinish?.();
    }
  });

  if (!visible) return null;
  return <primitive ref={ref} object={scene} />;
}
