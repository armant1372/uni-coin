import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Coins, Sparkles, Shield, Compass, ArrowLeft } from "lucide-react";
import UnicoinLogo from "./UnicoinLogo";

interface LandingPageProps {
  onEnter: () => void;
}

export default function LandingPage({ onEnter }: LandingPageProps) {
  const [isEntering, setIsEntering] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Parallax tilt effect on mouse move
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current || isEntering) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x: x * 30, y: y * -30 }); // Tilt up to 30 degrees
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const handleCoinClick = () => {
    if (isEntering) return;
    setIsEntering(true);
    // Wait for the rapid zoom animation to finish before proceeding to the main platform
    setTimeout(() => {
      onEnter();
    }, 900);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="min-h-screen bg-[#060417] text-white flex flex-col items-center justify-between p-6 md:p-12 relative overflow-hidden select-none font-sans"
      dir="rtl"
    >
      {/* 1. Liquid Fluid Glass Background Glows */}
      <div className="absolute inset-0 z-0">
        <motion.div 
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -60, 30, 0],
            scale: [1, 1.15, 0.9, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-[15%] left-[10%] w-[350px] md:w-[500px] h-[350px] md:h-[500px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen"
        />
        <motion.div 
          animate={{
            x: [0, -30, 50, 0],
            y: [0, 40, -40, 0],
            scale: [1, 0.9, 1.1, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-[20%] right-[5%] w-[400px] md:w-[600px] h-[400px] md:h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen"
        />
        <motion.div 
          animate={{
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none"
        />
      </div>

      {/* Grid Pattern overlay with Liquid Masking */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:40px_40px] opacity-25 z-0 pointer-events-none" />

      {/* Top Header Section */}
      <header className="w-full max-w-7xl mx-auto flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 p-[1px] shadow-[0_0_20px_rgba(34,211,238,0.2)]">
            <div className="w-full h-full bg-[#0d092c] rounded-[11px] flex items-center justify-center p-1.5">
              <UnicoinLogo size="100%" primaryColor="text-cyan-400" accentColor="text-purple-500" />
            </div>
          </div>
          <div>
            <span className="text-sm font-black tracking-wide text-white font-mono">UNICOIN</span>
            <span className="text-[9px] text-white/40 block font-mono -mt-0.5">SMART NFT HUB</span>
          </div>
        </div>

        {/* Dynamic Glass Pill */}
        <div className="backdrop-blur-md bg-white/5 border border-white/10 px-4 py-1.5 rounded-full text-[10px] text-white/60 flex items-center gap-2 font-mono">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></div>
          <span>MAINNET SIMULATOR ACTIVE</span>
        </div>
      </header>

      {/* 2. MAIN CENTERPIECE: 3D UNICOIN & Networks */}
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl relative z-10 my-8">
        
        {/* Subtle Network/Orbits */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          
          {/* Inner orbit */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute w-[280px] md:w-[360px] h-[280px] md:h-[360px] rounded-full border border-dashed border-white/10 flex items-center justify-center"
          >
            {/* Small active nodes on orbit */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]"></div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc]"></div>
          </motion.div>

          {/* Outer orbit (tilted opposite) */}
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 55, repeat: Infinity, ease: "linear" }}
            className="absolute w-[420px] md:w-[540px] h-[420px] md:h-[540px] rounded-full border border-dashed border-white/5 flex items-center justify-center transform -rotate-12"
          >
            <div className="absolute top-1/4 left-0 w-2 h-2 rounded-full bg-pink-400 shadow-[0_0_10px_#f472b6]"></div>
            <div className="absolute bottom-1/4 right-0 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></div>
          </motion.div>

          {/* Decorative network lines/crosshairs */}
          <div className="absolute w-[460px] md:w-[600px] h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
          <div className="absolute h-[460px] md:h-[600px] w-[1px] bg-gradient-to-b from-transparent via-white/10 to-transparent"></div>
        </div>

        {/* 3D Coin Interactive Container */}
        <motion.div
          animate={isEntering ? {
            scale: [1, 0.95, 22],
            rotate: [mousePos.x, mousePos.x * 2, mousePos.x + 720],
            opacity: [1, 1, 0],
          } : {
            rotateY: mousePos.x,
            rotateX: mousePos.y,
          }}
          transition={isEntering ? {
            duration: 0.9,
            ease: [0.16, 1, 0.3, 1] // Custom snappy spring-like cubic bezier
          } : {
            type: "spring",
            stiffness: 100,
            damping: 15
          }}
          onClick={handleCoinClick}
          className="cursor-pointer group relative flex items-center justify-center"
          style={{ perspective: 1000, transformStyle: "preserve-3d" }}
        >
          {/* Outer Interactive Ripple Hover effect */}
          <div className="absolute -inset-10 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-all duration-700 pointer-events-none" />

          {/* UNICOIN 3D Coin Object with Liquid Glass Layers */}
          <div 
            className="w-48 h-48 md:w-60 md:h-60 rounded-full flex items-center justify-center relative transition-all duration-500"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Layer 1: Backside Shadow Ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-600/30 via-transparent to-cyan-500/30 blur-md translate-z-[-20px] pointer-events-none" />

            {/* Layer 2: Core Metallic/Holographic Base */}
            <div className="absolute inset-0 rounded-full bg-[#08051a] border-[6px] border-white/10 shadow-inner translate-z-[-10px]" />

            {/* Layer 3: Glassmorphism Refraction Body */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-cyan-400/20 via-purple-500/15 to-pink-500/25 backdrop-blur-md border border-white/20 shadow-[0_0_40px_rgba(34,211,238,0.15)] group-hover:shadow-[0_0_60px_rgba(34,211,238,0.3)] transition-all duration-700 translate-z-[5px]">
              
              {/* Internal diagonal glares representing cut glass */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent rotate-45 transform scale-150 rounded-full" />
              <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-white/5 to-transparent -rotate-12 transform scale-125 rounded-full" />
            </div>

            {/* Layer 4: Floating Holographic Logo & Accents */}
            <div 
              className="absolute inset-0 flex flex-col items-center justify-center translate-z-[25px]"
              style={{ transform: "translateZ(25px)" }}
            >
              {/* Dynamic stylized double ring */}
              <div className="w-24 h-24 md:w-28 md:h-28 rounded-full border-2 border-dashed border-cyan-400/30 absolute animate-spin" style={{ animationDuration: "12s" }} />
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full border border-pink-400/20 absolute animate-spin" style={{ animationDuration: "8s", animationDirection: "reverse" }} />

              {/* Glowing Unicoin Logo Emblem inside the coin */}
              <div className="relative flex items-center justify-center w-16 h-16 md:w-20 md:h-20">
                <UnicoinLogo 
                  size="100%" 
                  primaryColor="gradient" 
                  accentColor="text-purple-400" 
                  className="filter drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]" 
                />
              </div>

              {/* Subtle inner circuitry micro-texts */}
              <div className="absolute bottom-10 md:bottom-12 text-[7px] md:text-[8px] font-mono tracking-[4px] text-purple-300/60 font-semibold uppercase">
                INTELLIGENT NETWORK
              </div>
            </div>

            {/* Layer 5: Rim Highlight / Dynamic Specular Reflection (Glares of glass) */}
            <div className="absolute inset-0 rounded-full border-2 border-white/20 pointer-events-none translate-z-[12px] mix-blend-overlay" />
            
          </div>
        </motion.div>

        {/* Descriptive Click prompt text */}
        <div className="mt-8 text-center space-y-3 max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-xl md:text-2xl font-black tracking-[3px] bg-gradient-to-l from-cyan-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              درگاه هوشمند یونی‌کوین
            </h2>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.5 }}
            className="text-xs text-white/70 leading-relaxed font-sans px-4"
          >
            برای فعال‌سازی پیوند عصبی و ورود شتاب‌زده به بازارگاه، کارگاه هوش مصنوعی و گالری سه‌بعدی، بر روی <span className="text-cyan-400 font-bold">هسته یونی‌کوین</span> ضربه بزنید.
          </motion.p>
          
          {/* Glowing Start Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCoinClick}
            disabled={isEntering}
            className="mt-4 px-6 py-3 rounded-2xl bg-gradient-to-l from-purple-600/35 to-cyan-500/35 hover:from-purple-600/50 hover:to-cyan-500/50 border border-white/10 hover:border-cyan-400/40 backdrop-blur-md text-xs font-black tracking-wider shadow-[0_0_30px_rgba(168,85,247,0.1)] hover:shadow-[0_0_40px_rgba(34,211,238,0.25)] transition-all cursor-pointer flex items-center gap-2 mx-auto"
          >
            {isEntering ? "در حال ورود..." : "ورود به پلتفرم"}
            <ArrowLeft className="w-3.5 h-3.5" />
          </motion.button>
        </div>

      </div>

      {/* 3. Bottom Bento-like Micro info badges conforming to strict minimalist logic */}
      <footer className="w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 z-10 relative mt-auto pt-6 border-t border-white/5">
        
        {/* Module 1: AI Engine details */}
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3 items-center text-right">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0 border border-cyan-500/15">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 block font-mono">INTELLIGENT NFT ENGINE</span>
            <span className="text-xs font-bold text-white block mt-0.5">تحلیل‌گر هوشمند قیمت و احساسات بازار</span>
          </div>
        </div>

        {/* Module 2: Security & Decentration */}
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3 items-center text-right">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0 border border-purple-500/15">
            <Shield className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 block font-mono">HYBRID LOCAL SECURITY</span>
            <span className="text-xs font-bold text-white block mt-0.5">سیستم بومی و آفلاین پردازش داده‌ها</span>
          </div>
        </div>

        {/* Module 3: Immersive Virtual Worlds */}
        <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3 items-center text-right">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center shrink-0 border border-pink-500/15">
            <Compass className="w-5 h-5 text-pink-400" />
          </div>
          <div>
            <span className="text-[10px] text-white/40 block font-mono">3D AMBIENT GALLERIES</span>
            <span className="text-xs font-bold text-white block mt-0.5">فضای سه‌بعدی و نگارخانه‌های مجازی</span>
          </div>
        </div>

      </footer>

    </div>
  );
}
