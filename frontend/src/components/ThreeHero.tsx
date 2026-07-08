'use strict';
'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';

function MarbleSlab({ textureUrl, position, rotationSpeed, size }: { 
  textureUrl: string; 
  position: [number, number, number]; 
  rotationSpeed: [number, number, number];
  size: [number, number, number];
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      textureUrl,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 1);
        setTexture(tex);
      },
      undefined,
      (e) => {
        console.warn('Failed to load slab texture, using fallback material:', textureUrl, e);
      }
    );
  }, [textureUrl]);

  useFrame((state) => {
    if (meshRef.current) {
      // Rotation
      meshRef.current.rotation.x += rotationSpeed[0] * 0.01;
      meshRef.current.rotation.y += rotationSpeed[1] * 0.01;
      meshRef.current.rotation.z += rotationSpeed[2] * 0.01;

      // Slight floating motion
      meshRef.current.position.y = position[1] + Math.sin(state.clock.getElapsedTime() * 0.5) * 0.2;
    }
  });

  return (
    <mesh ref={meshRef} position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      {texture ? (
        <meshStandardMaterial 
          map={texture} 
          roughness={0.1}
          metalness={0.1}
          bumpScale={0.05}
        />
      ) : (
        <meshStandardMaterial 
          color="#1e1e1e" 
          roughness={0.2}
          metalness={0.8}
        />
      )}
    </mesh>
  );
}

function Scene() {
  const groupRef = useRef<THREE.Group>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMouse({
        x: (e.clientX / window.innerWidth) - 0.5,
        y: (e.clientY / window.innerHeight) - 0.5,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (groupRef.current) {
      // Smooth mouse parallax
      groupRef.current.rotation.y += (mouse.x * 0.5 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (mouse.y * 0.3 - groupRef.current.rotation.x) * 0.05;
    }
  });

  // High-res luxury marble textures from Unsplash
  const texture1 = 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80'; // Granite Gold
  const texture2 = 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80'; // Carrara White
  const texture3 = 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80'; // Dark Marble

  return (
    <group ref={groupRef}>
      {/* Central White Carrara Slab */}
      <MarbleSlab 
        textureUrl={texture2} 
        position={[0, 0, 0]} 
        rotationSpeed={[0.1, 0.2, 0.05]} 
        size={[2.2, 3.8, 0.15]} 
      />

      {/* Outer Floating Gold/Granite Slab */}
      <MarbleSlab 
        textureUrl={texture1} 
        position={[-3.2, 1.2, -1.5]} 
        rotationSpeed={[0.2, -0.15, 0.1]} 
        size={[1.4, 2.5, 0.1]} 
      />

      {/* Bottom Right Dark Onyx Slab */}
      <MarbleSlab 
        textureUrl={texture3} 
        position={[3.0, -1.0, -1]} 
        rotationSpeed={[-0.1, 0.3, -0.2]} 
        size={[1.6, 2.8, 0.1]} 
      />

      {/* Luxury lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[5, 10, 5]} 
        intensity={1.2} 
        castShadow 
        shadow-mapSize={[2048, 2048]} 
      />
      <spotLight 
        position={[-5, 8, -2]} 
        intensity={0.8} 
        angle={0.6} 
        penumbra={1} 
        color="#C9A54D" // Gold reflection spot light
      />
      <pointLight position={[0, -4, 3]} intensity={0.6} color="#F6F6F6" />
    </group>
  );
}

export default function ThreeHero() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0 bg-jet-black flex items-center justify-center">
        <div className="text-gold tracking-widest text-lg uppercase animate-pulse">
          Loading 3D Showroom...
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
      <Canvas
        shadows
        camera={{ position: [0, 0, 6.5], fov: 50 }}
        style={{ pointerEvents: 'auto' }}
      >
        <Scene />
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          maxPolarAngle={Math.PI / 1.8} 
          minPolarAngle={Math.PI / 2.5}
        />
      </Canvas>
    </div>
  );
}
