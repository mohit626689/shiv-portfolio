"use client";

import { useRef, useEffect } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Center } from "@react-three/drei";
import * as THREE from "three";

interface ShivMeshProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

function ShivMesh({ scrollProgress, mouse }: ShivMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Load all 6 multi-angle textures
  const textures = useLoader(THREE.TextureLoader, [
    "/portrait/left_profile_8.png",  // 0: Far Left
    "/portrait/left_34_8.png",       // 1: 3/4 Left
    "/portrait/front_8.png",         // 2: Front
    "/portrait/right_34_8.png",      // 3: 3/4 Right
    "/portrait/right_profile_8.png", // 4: Far Right
    "/portrait/back_8.png",          // 5: Back View
  ]);

  // Configure textures (prevent wrapping/stretching issues)
  useEffect(() => {
    textures.forEach((tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
    });
  }, [textures]);

  // We will cross-fade between textures based on scrollProgress
  // scrollProgress goes from 0 to 1
  useFrame((state) => {
    if (!meshRef.current) return;

    // Calculate rotation based on scroll (fast full rotations)
    // Scroll progress maps to a rotation from 0 to Math.PI * 4 (two full 360-degree spins)
    const targetRotY = scrollProgress * Math.PI * 4;
    
    // Smoothly interpolate rotation Y (faster lag tracking)
    meshRef.current.rotation.y = THREE.MathUtils.lerp(
      meshRef.current.rotation.y,
      targetRotY,
      0.25
    );

    // Swap textures based on normalized angle of rotation Y
    const angle = meshRef.current.rotation.y;
    let normAngle = ((angle + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (normAngle < -Math.PI) normAngle += Math.PI * 2;

    let index = 2; // Default to front
    if (normAngle < -2.2) {
      index = 5; // Back
    } else if (normAngle < -1.1) {
      index = 0; // Left Profile
    } else if (normAngle < -0.3) {
      index = 1; // Left 3/4
    } else if (normAngle < 0.3) {
      index = 2; // Front
    } else if (normAngle < 1.1) {
      index = 3; // Right 3/4
    } else if (normAngle < 2.2) {
      index = 4; // Right Profile
    } else {
      index = 5; // Back
    }

    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    if (mat && mat.map !== textures[index]) {
      mat.map = textures[index];
      mat.needsUpdate = true;
    }

    // Subtle breathing/floating motion
    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      Math.sin(state.clock.getElapsedTime() * 1.5) * 0.15,
      0.05
    );

    // Mouse parallax tilt
    const targetRotX = mouse.y * 0.15;
    const targetRotZ = -mouse.x * 0.1;
    meshRef.current.rotation.x = THREE.MathUtils.lerp(meshRef.current.rotation.x, targetRotX, 0.05);
    meshRef.current.rotation.z = THREE.MathUtils.lerp(meshRef.current.rotation.z, targetRotZ, 0.05);

    // Smoothly transition position X/Y with mouse
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, mouse.x * 0.3, 0.05);
  });

  // We set aspect ratio based on cropped image size (256x300 roughly 1:1.17)
  const width = 3.5;
  const height = 4.1;

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <planeGeometry args={[width, height]} />
      {/* DoubleSide so we can see the back too */}
      <meshBasicMaterial 
        map={textures[2]} 
        transparent={true} 
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

interface Canvas3DProps {
  scrollProgress: number;
  mouse: { x: number; y: number };
}

export default function Canvas3D({ scrollProgress, mouse }: Canvas3DProps) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-10 canvas-container">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
      >
        {/* Lights for the R3F Canvas */}
        <ambientLight intensity={1.2} />
        <pointLight position={[5, 5, 5]} intensity={1.5} />
        
        {/* Emerald Rim Light placed behind the model */}
        <pointLight 
          position={[0, 0, -2]} 
          color="#10b981" 
          intensity={6} 
          distance={8} 
          decay={1.5} 
        />
        
        <Center>
          <ShivMesh scrollProgress={scrollProgress} mouse={mouse} />
        </Center>
      </Canvas>
    </div>
  );
}
