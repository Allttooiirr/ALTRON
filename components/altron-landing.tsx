"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, Sphere, Cylinder, Torus } from "@react-three/drei";
import { useRef } from "react";
import type { Group, Mesh } from "three";
import { ArrowRight, Atom, AudioLines, Cpu, Shield, Sparkles as SparkleIcon } from "lucide-react";
import Link from "next/link";

function AltronCharacter() {
  const root = useRef<Group>(null);
  const head = useRef<Group>(null);
  const chest = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (root.current) {
      root.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.28) * 0.22;
      root.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
    }
    if (head.current) {
      head.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.42) * 0.12;
      head.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.35) * 0.035;
    }
    if (chest.current) chest.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.7) * 0.025;
  });
  return <group ref={root}>
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.16}>
      <group position={[0, -0.08, 0]}>
        <mesh position={[0, 0.15, 0]} castShadow><capsuleGeometry args={[0.52, 0.78, 8, 20]} /><meshStandardMaterial color="#182d3b" metalness={0.82} roughness={0.25} /></mesh>
        <mesh ref={chest} position={[0, 0.22, 0.49]}><circleGeometry args={[0.22, 48]} /><meshBasicMaterial color="#78eaff" /></mesh>
        <mesh position={[0, 0.22, 0.47]}><torusGeometry args={[0.29, 0.025, 12, 64]} /><meshBasicMaterial color="#4bcde8" /></mesh>
        <group ref={head} position={[0, 1.15, 0]}>
          <mesh castShadow><sphereGeometry args={[0.53, 48, 48]} /><meshStandardMaterial color="#243e50" metalness={0.9} roughness={0.2} /></mesh>
          <mesh position={[0, -0.08, 0.43]}><sphereGeometry args={[0.39, 40, 24]} /><meshStandardMaterial color="#0b1721" metalness={0.55} roughness={0.24} /></mesh>
          <mesh position={[-0.17, -0.04, 0.77]}><sphereGeometry args={[0.045, 24, 24]} /><meshBasicMaterial color="#7af3ff" /></mesh>
          <mesh position={[0.17, -0.04, 0.77]}><sphereGeometry args={[0.045, 24, 24]} /><meshBasicMaterial color="#7af3ff" /></mesh>
          <mesh position={[0, -0.23, 0.75]}><boxGeometry args={[0.17, 0.018, 0.025]} /><meshBasicMaterial color="#53cde5" /></mesh>
          <mesh position={[0, 0.5, 0]}><torusGeometry args={[0.25, 0.025, 10, 48]} /><meshBasicMaterial color="#5ddff4" /></mesh>
        </group>
        {[-1,1].map(side => <group key={side} position={[side*0.66,0.28,0]}>
          <mesh castShadow rotation={[0,0,side*-0.12]}><capsuleGeometry args={[0.17,0.64,6,16]} /><meshStandardMaterial color="#1c3545" metalness={0.8} roughness={0.28}/></mesh>
          <mesh position={[0,-0.48,0.02]}><sphereGeometry args={[0.19,24,24]}/><meshStandardMaterial color="#36566a" metalness={0.85}/></mesh>
          <mesh position={[0,-0.65,0.07]}><capsuleGeometry args={[0.13,0.3,5,12]}/><meshStandardMaterial color="#182d3b" metalness={0.8}/></mesh>
          <mesh position={[0,-0.83,0.12]}><sphereGeometry args={[0.11,20,20]}/><meshBasicMaterial color="#4fd8f2"/></mesh>
        </group>)}
        {[-0.23,0.23].map(x => <group key={x} position={[x,-0.68,0]}>
          <mesh castShadow><capsuleGeometry args={[0.2,0.7,6,16]}/><meshStandardMaterial color="#1a3040" metalness={0.82} roughness={0.3}/></mesh>
          <mesh position={[0,-0.58,0.06]}><capsuleGeometry args={[0.16,0.55,6,16]}/><meshStandardMaterial color="#29485b" metalness={0.8}/></mesh>
          <mesh position={[0,-0.92,0.18]}><boxGeometry args={[0.38,0.16,0.55]}/><meshStandardMaterial color="#152b39" metalness={0.8}/></mesh>
        </group>)}
      </group>
    </Float>
    <mesh position={[0,-2.15,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.8,1.18,80]}/><meshBasicMaterial color="#50cfe9" transparent opacity={0.48}/></mesh>
    <mesh position={[0,-2.13,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.32,1.34,80]}/><meshBasicMaterial color="#50cfe9" transparent opacity={0.28}/></mesh>
  </group>;
}

function CharacterScene() {
  return <Canvas camera={{ position: [0,0.15,6.4], fov: 37 }} dpr={[1,1.8]}>
    <ambientLight intensity={0.65}/>
    <spotLight position={[4,6,5]} intensity={2.8} color="#b9f5ff" angle={0.55}/>
    <pointLight position={[-3,1,2]} intensity={2.5} color="#148ebc"/>
    <pointLight position={[2,-2,-2]} intensity={1.8} color="#3756c5"/>
    <AltronCharacter/>
    <Sparkles count={90} scale={[5,5,3]} size={1.8} speed={0.25} color="#71eaff"/>
  </Canvas>;
}

export default function AltronLanding() {
  return <main className="landing">
    <nav className="landing-nav">
      <Link href="/" className="landing-brand"><span className="landing-brand-icon"><Atom size={21}/></span><span>ALTRON<small>INTELLIGENCE SYSTEMS</small></span></Link>
      <div className="landing-nav-right"><span className="nav-status"><i/> SYSTEM ONLINE</span><a href="#about">ABOUT</a><Link href="/workspace" className="nav-enter">OPEN SYSTEM <ArrowRight size={14}/></Link></div>
    </nav>
    <section className="hero">
      <div className="hero-copy">
        <div className="hero-kicker"><span/> THE NEXT GENERATION OF PERSONAL AI</div>
        <h1>Beyond an<br/><em>assistant.</em><br/>An intelligence.</h1>
        <p className="hero-description">Meet ALTRON — a unified intelligence designed to think with you, explore ideas, shape digital worlds and connect the systems around you.</p>
        <div className="hero-actions"><Link href="/workspace" className="primary-cta">ENTER ALTRON <ArrowRight size={17}/></Link><a href="#about" className="secondary-cta">DISCOVER THE SYSTEM <span>↓</span></a></div>
        <div className="hero-proof"><div className="proof-line"/><span>ONE INTELLIGENCE</span><span className="proof-dot">/</span><span>LIMITLESS INTERFACES</span></div>
      </div>
      <div className="hero-visual"><div className="visual-glow"/><div className="visual-grid"/><div className="visual-orbit orbit-one"/><div className="visual-orbit orbit-two"/><div className="character-canvas"><CharacterScene/></div><div className="visual-label label-top"><span>FIG. 001</span><b>ALTRON CORE</b></div><div className="visual-label label-bottom"><i/> NEURAL INTERFACE ACTIVE</div><div className="floating-data data-left"><span>CORE</span><b>01</b><small>INTELLIGENCE</small></div><div className="floating-data data-right"><span>SYNC</span><b>98.7<small>%</small></b><small>SYSTEM INTEGRITY</small></div></div>
      <div className="hero-index">A NEW FORM OF INTELLIGENCE <span>— 2026</span></div>
    </section>
    <section id="about" className="landing-about"><div className="about-heading"><span>01 / THE ECOSYSTEM</span><h2>One core.<br/><em>Many dimensions.</em></h2></div><div className="ecosystem-grid">
      <article><div className="eco-icon"><Cpu/></div><span>01 / REASONING</span><h3>ALTRON CORE</h3><p>A central intelligence coordinating tools, context and complex workflows.</p></article>
      <article><div className="eco-icon"><AudioLines/></div><span>02 / INTERACTION</span><h3>NATURAL VOICE</h3><p>Speak naturally. ALTRON listens, understands and responds.</p></article>
      <article><div className="eco-icon"><Atom/></div><span>03 / CREATION</span><h3>SPATIAL STUDIO</h3><p>Explore scientific concepts and bring interactive 3D environments to life.</p></article>
      <article><div className="eco-icon"><Shield/></div><span>04 / CONNECTION</span><h3>CONNECTED SYSTEMS</h3><p>A permission-aware layer for the apps, devices and services you use.</p></article>
    </div></section>
    <footer className="landing-footer"><span>© 2026 ALTRON INTELLIGENCE SYSTEMS</span><span>BUILT FOR WHAT COMES NEXT <SparkleIcon size={13}/></span></footer>
  </main>;
}
