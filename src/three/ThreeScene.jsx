// src/three/ThreeScene.jsx
import { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import HeroScene from './HeroScene';

function CameraRig({ mouseX, mouseY }) {
  const { camera, size } = useThree();

  useEffect(() => {
    // Adjust base Z position based on aspect ratio
    // If aspect is narrow (mobile), pull camera back
    const isMobile = size.width < 768;
    const baseZ = isMobile ? 11 : 8.5;
    camera.position.z = baseZ;
  }, [size.width, camera]);

  useFrame(() => {
    camera.position.x += ((mouseX.current || 0) * 1.2 - camera.position.x) * 0.05;
    camera.position.y += (-(mouseY.current || 0) * 0.6 + 0.4 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function ThreeScene() {
  const mouseX = useRef(0), mouseY = useRef(0);
  useEffect(() => {
    const m = e => {
      mouseX.current = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY.current = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', m);
    return () => window.removeEventListener('mousemove', m);
  }, []);

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
      <Canvas camera={{ position: [0, 0.4, 8.5], fov: 44 }} gl={{ alpha: true, antialias: true }} dpr={[1, 2]} style={{ pointerEvents: 'none' }}>
        {/* Cool teal rim lighting — matches new navy theme */}
        <ambientLight color="#c8e8ff" intensity={5.5} />
        <directionalLight position={[4, 8, 4]} intensity={3.0} color="#ffffff" />
        <directionalLight position={[-4, 3, 3]} intensity={1.8} color="#a0d4ff" />
        <directionalLight position={[0, -2, 6]} intensity={2.2} color="#dbeafe" />
        <pointLight position={[2, 2, 3]} intensity={1.2} color="#00e5cc" distance={12} />
        <CameraRig mouseX={mouseX} mouseY={mouseY} />
        <HeroScene mouseX={mouseX} mouseY={mouseY} />
      </Canvas>
    </div>
  );
}
