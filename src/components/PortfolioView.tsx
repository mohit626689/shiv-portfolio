"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SplitType from "split-type";
import { 
  ArrowUpRight, 
  Layers, 
  Cpu, 
  FileText, 
  MessageSquare, 
  Calendar, 
  Mail, 
  ExternalLink 
} from "lucide-react";
import Canvas3D from "./Canvas3D";

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

export default function PortfolioView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollData = useRef({ progress: 0 });
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  
  // Track mouse coordinates for 3D parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to [-1, 1]
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      setMouse({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    // 1. Stagger in Hero Title using SplitType
    const heroTitle = new SplitType("#hero-title", { types: "chars" });
    if (heroTitle.chars) {
      gsap.fromTo(
        heroTitle.chars,
        { opacity: 0, y: 80, scale: 0.8 },
        { 
          opacity: 1, 
          y: 0, 
          scale: 1, 
          duration: 0.6, 
          stagger: 0.02, 
          ease: "power4.out" 
        }
      );
    }

    // 2. Track global scroll progress for 3D rotation
    ScrollTrigger.create({
      trigger: containerRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollData.current.progress = self.progress;
      }
    });

    // 3. Stats Strip Count Up Animation
    const statNumbers = document.querySelectorAll(".stat-number");
    statNumbers.forEach((stat) => {
      const target = parseInt(stat.getAttribute("data-target") || "0", 10);
      const suffix = stat.getAttribute("data-suffix") || "";
      const obj = { val: 0 };
      
      gsap.to(obj, {
        val: target,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: stat,
          start: "top 85%",
        },
        onUpdate: () => {
          stat.textContent = Math.floor(obj.val) + suffix;
        }
      });
    });

    // 4. Pillars Section Pinning & Staggered Reveal
    const pillarTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: "#pillars-section",
        start: "top top",
        end: "+=1200", // Length of scroll (reduced from 3000 for faster scroll-scrub)
        pin: true,
        scrub: true,
      }
    });

    pillarTimeline
      // Reveal Pillar 1, keep 2 and 3 hidden
      .to("#pillar-1", { opacity: 1, y: 0, duration: 1 })
      .to("#pillar-1", { opacity: 0.15, duration: 1 }, "+=0.3")
      // Reveal Pillar 2
      .to("#pillar-2", { opacity: 1, y: 0, duration: 1 }, "-=0.1")
      .to("#pillar-2", { opacity: 0.15, duration: 1 }, "+=0.3")
      // Reveal Pillar 3
      .to("#pillar-3", { opacity: 1, y: 0, duration: 1 }, "-=0.1");

    // Refresh ScrollTrigger to ensure calculations are correct
    ScrollTrigger.refresh();

    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
      if (heroTitle) heroTitle.revert();
    };
  }, []);

  // Card Hover 3D Tilt Effect
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>, cardId: string) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // x position within the element
    const y = e.clientY - rect.top;  // y position within the element
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Tilt calculations
    const rotateX = (centerY - y) / 10; 
    const rotateY = (x - centerX) / 10;
    
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    card.style.boxShadow = "0 20px 40px rgba(16, 185, 129, 0.2)";
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    card.style.boxShadow = "none";
  };

  return (
    <div ref={containerRef} className="relative w-full min-h-screen">
      {/* Film Grain Noise overlay */}
      <div className="noise-overlay" />

      {/* Floating 3D Canvas Canvas Container */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-10">
        <Canvas3D scrollProgress={scrollData.current.progress} mouse={mouse} />
      </div>

      {/* Hero Section */}
      <section className="relative w-full min-h-screen flex flex-col justify-center px-6 md:px-16 lg:px-24 z-20 py-20">
        <div 
          className="relative z-10 max-w-3xl mt-auto p-8 md:p-12 rounded-3xl bg-gradient-to-r from-black/95 via-black/85 to-transparent backdrop-blur-[2px] border border-emerald-500/10 box-glow-emerald"
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}
        >
          {/* Subtitle / rim light backdrop */}
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-emerald-500/20 bg-emerald-500/5 text-emerald-300 rounded-full text-xs md:text-sm font-semibold tracking-wider uppercase mb-6 glow-emerald">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            AI Automation Consultant
          </div>

          <h1 
            id="hero-title"
            className="text-7xl md:text-[8rem] lg:text-[10rem] font-display uppercase leading-[0.8] tracking-tighter text-[#f5f5f0] mb-6"
            style={{ textShadow: "0 4px 20px rgba(0,0,0,0.95)" }}
          >
            Shiv Pratap<br />Singh
          </h1>
          
          <p className="text-xl md:text-2xl lg:text-3xl text-emerald-400 font-semibold tracking-wide">
            I build systems that save businesses hours every week.
          </p>
          <p className="mt-4 text-base md:text-lg text-[#e5e5e0] leading-relaxed max-w-xl">
            Custom AI agents, intelligent document automation pipelines, and automated business operations.
          </p>
        </div>

        {/* Scroll affordance */}
        <div className="mt-auto flex items-center gap-4 text-[#c4c4c0] text-sm tracking-wider uppercase pt-12">
          <span>Scroll down</span>
          <div className="w-12 h-[1px] bg-emerald-500/35" />
        </div>
      </section>

      {/* Stats Strip */}
      <section className="relative w-full py-16 bg-[#060c09]/80 border-y border-emerald-500/10 backdrop-blur-md z-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-emerald-500/10">
          <div className="flex flex-col justify-center items-center text-center p-4">
            <span 
              className="stat-number text-4xl md:text-5xl lg:text-6xl font-display text-emerald-400 glow-emerald"
              data-target="20"
              data-suffix="+"
            >
              0+
            </span>
            <span className="text-xs md:text-sm text-[#c4c4c0] uppercase tracking-widest mt-2">
              Systems Built
            </span>
          </div>

          <div className="flex flex-col justify-center items-center text-center p-4">
            <span 
              className="stat-number text-4xl md:text-5xl lg:text-6xl font-display text-emerald-400 glow-emerald"
              data-target="6"
              data-suffix=""
            >
              0
            </span>
            <span className="text-xs md:text-sm text-[#c4c4c0] uppercase tracking-widest mt-2">
              Service Categories
            </span>
          </div>

          <div className="flex flex-col justify-center items-center text-center p-4">
            <span 
              className="stat-number text-4xl md:text-5xl lg:text-6xl font-display text-emerald-400 glow-emerald"
              data-target="12"
              data-suffix="+"
            >
              0+
            </span>
            <span className="text-xs md:text-sm text-[#c4c4c0] uppercase tracking-widest mt-2">
              Hours/Week Saved
            </span>
          </div>

          <div className="flex flex-col justify-center items-center text-center p-4">
            <span 
              className="stat-number text-4xl md:text-5xl lg:text-6xl font-display text-emerald-400 glow-emerald"
              data-target="85"
              data-suffix="%"
            >
              0%
            </span>
            <span className="text-xs md:text-sm text-[#c4c4c0] uppercase tracking-widest mt-2">
              Manual Work Cut
            </span>
          </div>

          <div className="flex flex-col justify-center items-center text-center p-4 col-span-2 md:col-span-1">
            <span 
              className="stat-number text-4xl md:text-5xl lg:text-6xl font-display text-emerald-400 glow-emerald"
              data-target="4"
              data-suffix="x"
            >
              0x
            </span>
            <span className="text-xs md:text-sm text-[#c4c4c0] uppercase tracking-widest mt-2">
              Impressions Boost
            </span>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section 
        id="pillars-section" 
        className="relative w-full h-screen flex flex-col justify-center px-6 md:px-16 lg:px-24 z-20"
      >
        <div className="max-w-4xl grid grid-cols-1 gap-12 relative">
          <h2 className="text-sm md:text-base font-semibold tracking-widest text-emerald-400 uppercase mb-4 glow-emerald">
            Core Expertises
          </h2>

          {/* Pillar 1 */}
          <div 
            id="pillar-1" 
            className="flex gap-6 md:gap-10 opacity-0 transform translate-y-12 transition-all duration-300"
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-emerald">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-3xl md:text-5xl font-display uppercase tracking-wide text-[#f5f5f0]">
                Custom AI Automation
              </h3>
              <p className="mt-3 text-lg md:text-xl text-[#c4c4c0] max-w-xl leading-relaxed">
                Save hours every week through automation. Connect APIs, integrate AI intelligence, and link operations seamlessly.
              </p>
            </div>
          </div>

          {/* Pillar 2 */}
          <div 
            id="pillar-2" 
            className="flex gap-6 md:gap-10 opacity-0 transform translate-y-12 transition-all duration-300"
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-emerald">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-3xl md:text-5xl font-display uppercase tracking-wide text-[#f5f5f0]">
                AI Agents
              </h3>
              <p className="mt-3 text-lg md:text-xl text-[#c4c4c0] max-w-xl leading-relaxed">
                Always-on AI teammates for repeatable work. Deploy autonomous agents to handle lead qualification, operations, and support.
              </p>
            </div>
          </div>

          {/* Pillar 3 */}
          <div 
            id="pillar-3" 
            className="flex gap-6 md:gap-10 opacity-0 transform translate-y-12 transition-all duration-300"
          >
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 glow-emerald">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-3xl md:text-5xl font-display uppercase tracking-wide text-[#f5f5f0]">
                Document Automation
              </h3>
              <p className="mt-3 text-lg md:text-xl text-[#c4c4c0] max-w-xl leading-relaxed">
                Turn unstructured documents into clean data. Extract structured fields from PDFs, invoices, and bank statements instantly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Case Studies Work Section */}
      <section className="relative w-full py-32 px-6 md:px-16 lg:px-24 bg-[#060c09]/90 z-20 border-t border-emerald-500/5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="text-sm font-semibold tracking-widest text-emerald-400 uppercase glow-emerald">
                Selected Work
              </span>
              <h2 className="text-5xl md:text-7xl font-display uppercase mt-2">
                Case Studies
              </h2>
            </div>
            <p className="mt-4 md:mt-0 text-[#c4c4c0] text-base md:text-lg max-w-sm">
              Real systems built for real clients, optimized for maximum leverage.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div 
              onMouseMove={(e) => handleCardMouseMove(e, "card1")}
              onMouseLeave={handleCardMouseLeave}
              className="group relative flex flex-col justify-between p-8 min-h-[380px] bg-[#0d0d0d] border border-emerald-500/10 rounded-2xl transition-all duration-300 ease-out cursor-pointer hover:border-emerald-500/30 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-125" />
              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                  Invoice Processing Agent
                </span>
                <h3 className="text-3xl font-display uppercase text-[#f5f5f0] group-hover:text-emerald-300 mt-4 leading-tight">
                  85% Manual Work Removed
                </h3>
                <p className="mt-4 text-[#c4c4c0] text-sm leading-relaxed">
                  Engineered an autonomous invoice processor utilizing Gemini multimodal APIs to parse unstructured document streams. Removed clerical manual audits and dropped data errors near zero.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between">
                <span className="text-xs text-emerald-400 font-semibold group-hover:underline">
                  View Case Study
                </span>
                <ArrowUpRight className="w-5 h-5 text-emerald-400 transform transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </div>

            {/* Card 2 */}
            <div 
              onMouseMove={(e) => handleCardMouseMove(e, "card2")}
              onMouseLeave={handleCardMouseLeave}
              className="group relative flex flex-col justify-between p-8 min-h-[380px] bg-[#0d0d0d] border border-emerald-500/10 rounded-2xl transition-all duration-300 ease-out cursor-pointer hover:border-emerald-500/30 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-125" />
              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                  PDF Extraction Engine
                </span>
                <h3 className="text-3xl font-display uppercase text-[#f5f5f0] group-hover:text-emerald-300 mt-4 leading-tight">
                  Days to Minutes Processing
                </h3>
                <p className="mt-4 text-[#c4c4c0] text-sm leading-relaxed">
                  Built a serverless API processing framework converting legacy PDFs, tables, and nested financial statements into structured schema-validated database outputs instantly.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between">
                <span className="text-xs text-emerald-400 font-semibold group-hover:underline">
                  View Case Study
                </span>
                <ArrowUpRight className="w-5 h-5 text-emerald-400 transform transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </div>

            {/* Card 3 */}
            <div 
              onMouseMove={(e) => handleCardMouseMove(e, "card3")}
              onMouseLeave={handleCardMouseLeave}
              className="group relative flex flex-col justify-between p-8 min-h-[380px] bg-[#0d0d0d] border border-emerald-500/10 rounded-2xl transition-all duration-300 ease-out cursor-pointer hover:border-emerald-500/30 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full pointer-events-none transition-transform duration-500 group-hover:scale-125" />
              <div>
                <span className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                  Real Estate Lead Automation
                </span>
                <h3 className="text-3xl font-display uppercase text-[#f5f5f0] group-hover:text-emerald-300 mt-4 leading-tight">
                  3x Qualified Meetings Booked
                </h3>
                <p className="mt-4 text-[#c4c4c0] text-sm leading-relaxed">
                  Designed a lead routing and scheduling pipeline using smart triggers and real-time AI agents. Boosted conversions while slashing client response times to seconds.
                </p>
              </div>
              <div className="mt-8 flex items-center justify-between">
                <span className="text-xs text-emerald-400 font-semibold group-hover:underline">
                  View Case Study
                </span>
                <ArrowUpRight className="w-5 h-5 text-emerald-400 transform transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Finale Section */}
      <section className="relative w-full py-40 px-6 md:px-16 lg:px-24 bg-[#050a08]/90 z-20 border-t border-emerald-500/5 flex flex-col items-center text-center">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 border border-emerald-500/20 bg-emerald-500/5 text-emerald-300 rounded-full text-xs md:text-sm font-semibold tracking-wider uppercase mb-8 glow-emerald">
            Get in touch
          </div>
          
          <h2 className="text-5xl md:text-[6rem] font-display uppercase leading-[0.9] text-[#f5f5f0] mb-8">
            Let's Build Something<br />That Saves You Hours<br />Every Week 🚀
          </h2>
          
          <p className="text-lg md:text-xl text-[#c4c4c0] max-w-xl mx-auto mb-12">
            Leverage custom autonomous agents, LLM tool integrations, and intelligent workflow automation to reclaim your time.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24">
            <a 
              href="https://wa.me/918989198755" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-3 px-8 py-4 bg-[#10b981] hover:bg-[#34d399] text-black font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg shadow-emerald-500/25"
            >
              <MessageSquare className="w-5 h-5" />
              Chat on WhatsApp
            </a>
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                alert("Strategy booking payment link triggered!");
              }}
              className="inline-flex items-center gap-3 px-8 py-4 border border-emerald-500/30 hover:border-emerald-500 text-emerald-300 font-semibold rounded-full transition-all duration-300 bg-emerald-500/5 hover:bg-emerald-500/10"
            >
              <Calendar className="w-5 h-5 text-emerald-400" />
              Pay & Book Strategy Call ($17)
            </a>
          </div>
        </div>

        {/* Footer */}
        <footer className="w-full max-w-6xl mt-auto pt-16 border-t border-emerald-500/5 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-[#c4c4c0]">
          <div>
            &copy; {new Date().getFullYear()} Shiv Pratap Singh. All rights reserved.
          </div>
          <div className="flex items-center gap-8">
            <a 
              href="https://linkedin.com/in/shivpratap06" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0h.003z"/>
              </svg>
              LinkedIn
            </a>
            <a 
              href="https://github.com/shivpratap06" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
              </svg>
              GitHub
            </a>
            <a 
              href="mailto:shivpratap06@gmail.com" 
              className="flex items-center gap-2 hover:text-emerald-400 transition-colors"
            >
              <Mail className="w-4 h-4" />
              Email
            </a>

          </div>
        </footer>
      </section>
    </div>
  );
}
