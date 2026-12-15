import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const AnimatedSphere = () => {
  const sphereRef = useRef<THREE.Mesh>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame(() => {
    if (sphereRef.current) {
      sphereRef.current.rotation.x += 0.001;
      sphereRef.current.rotation.y += 0.001;
      sphereRef.current.position.x = mouseRef.current.x * 0.35;
      sphereRef.current.position.y = mouseRef.current.y * 0.35;
    }
  });

  return (
    <Sphere ref={sphereRef as any} visible args={[1, 100, 200]} scale={2.4}>
      <MeshDistortMaterial
        color="#0f172a"
        attach="material"
        distort={0.45}
        speed={1.8}
        roughness={0.08}
        metalness={0.92}
        emissive="#d4af37"
        emissiveIntensity={0.28}
      />
    </Sphere>
  );
};

const HeroCanvas = () => (
  <div className="pointer-events-none absolute right-[-8%] top-16 hidden h-[560px] w-[560px] opacity-50 lg:block">
    <Canvas camera={{ position: [0, 0, 5] }}>
      <ambientLight intensity={0.45} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-8, -6, 4]} intensity={0.7} color="#d4af37" />
      <AnimatedSphere />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.4} />
    </Canvas>
  </div>
);

export default HeroCanvas;
