import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

export function ParticleBackground() {
  const pointsRef = useRef<THREE.Points>(null);

  const particleCount = 2000;

  const [positions, colors, speeds] = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    const colorPalette = [
      new THREE.Color('#2E7D32'), // Deep forest green
      new THREE.Color('#F9A825'), // Warm gold
      new THREE.Color('#FFFFFF'), // Soft white
    ];

    for (let i = 0; i < particleCount; i++) {
      // Random positions across the canvas
      positions[i * 3] = (Math.random() - 0.5) * 20; // x
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20; // y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10; // z

      // Random color from palette
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Random speed between 0.002 and 0.008
      speeds[i] = Math.random() * 0.006 + 0.002;
    }

    return [positions, colors, speeds];
  }, [particleCount]);

  useFrame(() => {
    if (!pointsRef.current) return;

    const positionsArray = pointsRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      // Move upward
      positionsArray[i * 3 + 1] += speeds[i];

      // Reset to bottom if it goes too high
      if (positionsArray[i * 3 + 1] > 10) {
        positionsArray[i * 3 + 1] = -10;
      }
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    // Rotate entire system slowly
    pointsRef.current.rotation.y += 0.0003;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
