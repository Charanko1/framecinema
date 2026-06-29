"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";

// ─────────────────────────────────────────────────────────────────
//  FrameLanding.tsx — FRAME Cinematic Studio
//
//  SETUP:
//  1. Copy sprite.jpg → /public/sprite.jpg  (download dari Claude)
//  2. Copy file ini   → /app/FrameLanding.tsx (atau components/)
//  3. Di app/page.tsx:
//       import FrameLanding from "./FrameLanding";
//       export default function Page() { return <FrameLanding />; }
//  4. package.json → "dev": "next dev"  (tanpa --turbopack)
// ─────────────────────────────────────────────────────────────────

const TOTAL_FRAMES = 300;
const COLS         = 10;
const FW           = 1280;
const FH           = 720;

const GOLD     = "#C9A96E";
const GOLD_DIM = "#8a6e42";
const BG       = "#0C0C0C";
const SURFACE  = "#141414";
const TEXT     = "#F5F0E8";
const MUTED    = "rgba(245,240,232,0.38)";
const BORDER   = "rgba(245,240,232,0.08)";
const DISPLAY  = "'Cormorant Garamond', Georgia, serif";
const BODY     = "'DM Sans', system-ui, sans-serif";

interface Scene {
  from: number;
  to: number;
  eyebrow: string;
  title: React.ReactNode;
  body: string;
}

const SCENES: Scene[] = [
  {
    from: 0, to: 0.2,
    eyebrow: "Cinematic Studio · Est. 2019",
    title: <>We craft<br /><em>moving</em><br />stories.</>,
    body: "Visual narratives built to hold attention, shift perception, and endure.",
  },
  {
    from: 0.2, to: 0.4,
    eyebrow: "Our approach",
    title: <>Every<br />frame is a<br /><em>choice.</em></>,
    body: "We don't shoot content. We design visual worlds — from concept to color grade.",
  },
  {
    from: 0.4, to: 0.6,
    eyebrow: "The craft",
    title: <>Light.<br />Motion.<br /><em>Silence.</em></>,
    body: "The moments between cuts are where meaning lives. We obsess over the in-between.",
  },
  {
    from: 0.6, to: 0.8,
    eyebrow: "For brands that endure",
    title: <>Built to<br />be <em>remembered.</em></>,
    body: "We work with a small number of partners each year. Each gets our full attention.",
  },
  {
    from: 0.8, to: 1.01,
    eyebrow: "Jakarta · Singapore · Worldwide",
    title: <>Your story<br />starts<br /><em>here.</em></>,
    body: "Let's make something that lasts beyond the moment it's made.",
  },
];

function drawSpriteFrame(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLImageElement,
  fi: number,
  cw: number,
  ch: number
): void {
  const col   = fi % COLS;
  const row   = Math.floor(fi / COLS);
  const sx    = col * FW;
  const sy    = row * FH;
  const scale = Math.max(cw / FW, ch / FH);
  const dw    = FW * scale;
  const dh    = FH * scale;
  const dx    = (cw - dw) / 2;
  const dy    = (ch - dh) / 2;
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(sprite, sx, sy, FW, FH, dx, dy, dw, dh);
}

function paintThumb(canvas: HTMLCanvasElement, sprite: HTMLImageElement, fi: number): void {
  const cw = canvas.offsetWidth  || 900;
  const ch = canvas.offsetHeight || 450;
  canvas.width  = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  drawSpriteFrame(ctx, sprite, fi, cw, ch);
}

// ── Sub-components ────────────────────────────────────────────────

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: "0.6rem", letterSpacing: "0.35em",
      textTransform: "uppercase", color: GOLD, display: "block",
    }}>
      {children}
    </span>
  );
}

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVis(true); },
      { threshold: 0.12 }
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{
      opacity: vis ? 1 : 0,
      transform: vis ? "translateY(0)" : "translateY(40px)",
      transition: `opacity 0.9s ease ${delay}ms, transform 0.9s ease ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

function SceneText({ scene, visible }: { scene: Scene; visible: boolean }) {
  const [phase, setPhase] = useState<"hidden" | "entering" | "active" | "exiting">("hidden");
  const prevRef = useRef(visible);
  useEffect(() => {
    if (visible && !prevRef.current) {
      setPhase("entering");
      const t = setTimeout(() => setPhase("active"), 40);
      prevRef.current = true;
      return () => clearTimeout(t);
    }
    if (!visible && prevRef.current) {
      setPhase("exiting");
      const t = setTimeout(() => setPhase("hidden"), 450);
      prevRef.current = false;
      return () => clearTimeout(t);
    }
  }, [visible]);

  const opacity = phase === "active" ? 1 : 0;
  const ty = phase === "entering" ? "20px" : phase === "exiting" ? "-14px" : "20px";

  return (
    <div style={{
      position: "absolute", bottom: "4.5rem", left: "3rem", right: "3rem",
      display: "flex", flexDirection: "column", gap: "1rem",
      opacity, transform: `translateY(${ty})`,
      transition: "opacity 0.55s ease, transform 0.55s ease",
      pointerEvents: "none",
    }}>
      <Eyebrow>{scene.eyebrow}</Eyebrow>
      <h2 style={{
        fontFamily: DISPLAY,
        fontSize: "clamp(3rem, 7vw, 6.5rem)",
        fontWeight: 300, lineHeight: 0.95,
        letterSpacing: "-0.01em", color: TEXT, maxWidth: 750,
      }}>
        {scene.title}
      </h2>
      <p style={{ fontSize: "0.78rem", lineHeight: 1.85, color: MUTED, fontWeight: 300, maxWidth: 400 }}>
        {scene.body}
      </p>
    </div>
  );
}

function StatItem({ num, suffix, label, delay }: {
  num: string; suffix: string; label: string; delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.2 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{
      display: "flex", flexDirection: "column", gap: "0.6rem",
      opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(30px)",
      transition: `opacity 0.9s ease ${delay}ms, transform 0.9s ease ${delay}ms`,
    }}>
      <div style={{ fontFamily: DISPLAY, fontSize: "clamp(3rem,5vw,4.5rem)", fontWeight: 300, lineHeight: 1 }}>
        {num}<span style={{ color: GOLD }}>{suffix}</span>
      </div>
      <div style={{ fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED }}>
        {label}
      </div>
    </div>
  );
}

function ServiceCard({ num, name, body, delay }: {
  num: string; name: string; body: string; delay: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.12 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? SURFACE : BG,
        padding: "2.5rem 2rem",
        display: "flex", flexDirection: "column", gap: "1.2rem",
        cursor: "default",
        opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(40px)",
        transition: `background 0.3s, opacity 0.9s ease ${delay}ms, transform 0.9s ease ${delay}ms`,
      }}
    >
      <div style={{ fontFamily: DISPLAY, fontSize: "0.8rem", color: GOLD_DIM, fontWeight: 300, letterSpacing: "0.1em" }}>{num}</div>
      <div style={{ fontFamily: DISPLAY, fontSize: "1.4rem", fontWeight: 400, lineHeight: 1.2 }}>{name}</div>
      <div style={{ fontSize: "0.75rem", lineHeight: 1.85, color: MUTED, fontWeight: 300 }}>{body}</div>
      <div style={{
        marginTop: "auto", paddingTop: "1.5rem",
        fontSize: "0.6rem", letterSpacing: "0.2em", textTransform: "uppercase",
        color: hovered ? GOLD : GOLD_DIM,
        display: "flex", alignItems: "center", gap: hovered ? "1rem" : "0.6rem",
        transition: "color 0.3s, gap 0.3s",
      }}>
        Explore <span>→</span>
      </div>
    </div>
  );
}

function WorkCard({ canvasRef, client, title, featured = false }: {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  client: string; title: string; featured?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: "relative", overflow: "hidden", background: SURFACE,
          aspectRatio: featured ? "21/9" : "16/9",
          gridColumn: featured ? "span 2" : undefined,
          cursor: "pointer",
        }}
      >
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to top, rgba(12,12,12,0.85) 0%, transparent 50%)",
          opacity: hovered ? 1 : 0, transition: "opacity 0.4s",
          display: "flex", alignItems: "flex-end", padding: "1.5rem",
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
            <div style={{ fontSize: "0.6rem", letterSpacing: "0.25em", textTransform: "uppercase", color: GOLD }}>{client}</div>
            <div style={{ fontFamily: DISPLAY, fontSize: "1.2rem", fontWeight: 400 }}>{title}</div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

// ── Main component ────────────────────────────────────────────────
export default function FrameLanding() {
  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const ctxRef       = useRef<CanvasRenderingContext2D | null>(null);
  const spriteRef    = useRef<HTMLImageElement | null>(null);
  const trackRef     = useRef<HTMLDivElement>(null);
  const lastFrameRef = useRef(-1);
  const lastSceneRef = useRef(-1);
  const wc0 = useRef<HTMLCanvasElement>(null);
  const wc1 = useRef<HTMLCanvasElement>(null);
  const wc2 = useRef<HTMLCanvasElement>(null);

  const [loaded,       setLoaded]       = useState(false);
  const [loaderPct,    setLoaderPct]    = useState(0);
  const [loaderOut,    setLoaderOut]    = useState(false);
  const [scrollGone,   setScrollGone]   = useState(false);
  const [progress,     setProgress]     = useState(0);
  const [frameIdx,     setFrameIdx]     = useState(0);
  const [activeScene,  setActiveScene]  = useState(0);
  const [pageProgress, setPageProgress] = useState(0);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = ctxRef.current; const sprite = spriteRef.current;
    if (ctx && sprite && lastFrameRef.current >= 0)
      drawSpriteFrame(ctx, sprite, lastFrameRef.current, canvas.width, canvas.height);
  }, []);

  // Load sprite from /public/sprite.jpg
  useEffect(() => {
    const img = new Image();
    spriteRef.current = img;

    // Show real load progress via XHR
    const xhr = new XMLHttpRequest();
    xhr.open("GET", "/sprite.jpg", true);
    xhr.responseType = "blob";
    xhr.onprogress = (e) => {
      if (e.lengthComputable) setLoaderPct(Math.floor((e.loaded / e.total) * 95));
    };
    xhr.onload = () => {
      setLoaderPct(100);
      img.onload = () => {
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.width  = window.innerWidth;
          canvas.height = window.innerHeight;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctxRef.current = ctx;
            drawSpriteFrame(ctx, img, 0, canvas.width, canvas.height);
            lastFrameRef.current = 0;
          }
        }
        if (wc0.current) paintThumb(wc0.current, img, 60);
        if (wc1.current) paintThumb(wc1.current, img, 140);
        if (wc2.current) paintThumb(wc2.current, img, 220);
        setLoaded(true);
        setTimeout(() => setLoaderOut(true), 400);
      };
      img.src = URL.createObjectURL(xhr.response);
    };
    xhr.send();
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const trackH   = track.offsetHeight - window.innerHeight;
      const scrolled = Math.max(0, window.scrollY);
      const prog     = Math.min(1, scrolled / trackH);
      const fi       = Math.min(TOTAL_FRAMES - 1, Math.floor(prog * TOTAL_FRAMES));
      const pageH    = document.body.scrollHeight - window.innerHeight;

      setProgress(prog);
      setFrameIdx(fi);
      setPageProgress(Math.min(1, scrolled / pageH));
      if (scrolled > 30) setScrollGone(true);

      const ctx = ctxRef.current; const sprite = spriteRef.current; const canvas = canvasRef.current;
      if (ctx && sprite && canvas && fi !== lastFrameRef.current) {
        lastFrameRef.current = fi;
        drawSpriteFrame(ctx, sprite, fi, canvas.width, canvas.height);
      }

      let si = SCENES.findIndex(s => prog >= s.from && prog < s.to);
      if (si === -1) si = SCENES.length - 1;
      if (si !== lastSceneRef.current) { lastSceneRef.current = si; setActiveScene(si); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize,   { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", resize); };
  }, [resize]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const track = trackRef.current; if (!track) return;
      const s = track.offsetHeight - window.innerHeight;
      let d = 0;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") d =  s / TOTAL_FRAMES;
      if (e.key === "ArrowLeft"  || e.key === "ArrowUp")   d = -s / TOTAL_FRAMES;
      if (d) window.scrollBy({ top: d, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { background: ${BG}; scroll-behavior: smooth; }
        body { background: ${BG}; color: ${TEXT}; font-family: ${BODY}; overflow-x: hidden; }
        em   { font-style: italic; color: ${GOLD}; }
        a    { text-decoration: none; color: inherit; }
        @keyframes line-drop {
          0%,100% { transform: scaleY(0); transform-origin: top; opacity: 0; }
          30%     { transform: scaleY(1); transform-origin: top; opacity: 1; }
          70%     { transform: scaleY(1); transform-origin: bottom; opacity: 1; }
          100%    { transform: scaleY(0); transform-origin: bottom; opacity: 0; }
        }
        @media (max-width: 768px) {
          .nav-links, .nav-cta, .reel-ctr { display: none !important; }
          .about-grid { grid-template-columns: 1fr !important; padding: 6rem 1.5rem !important; }
          .svc-header { grid-template-columns: 1fr !important; }
          .svc-grid   { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
          .work-grid  { grid-template-columns: 1fr !important; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { transition: none !important; animation: none !important; }
        }
      `}</style>

      {/* Loader */}
      <div style={{
        position: "fixed", inset: 0, background: BG, zIndex: 200,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2rem",
        opacity: loaderOut ? 0 : 1, pointerEvents: loaderOut ? "none" : "all",
        transition: "opacity 0.9s ease",
      }}>
        <div style={{ fontFamily: DISPLAY, fontSize: "2rem", fontWeight: 300, letterSpacing: "0.5em" }}>FRAME</div>
        <div style={{ width: 160, height: 1, background: "rgba(255,255,255,0.08)" }}>
          <div style={{ height: "100%", width: `${loaderPct}%`, background: GOLD, transition: "width 0.2s linear" }} />
        </div>
        <div style={{ fontSize: "0.6rem", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED }}>
          {loaderPct < 100 ? `${loaderPct}%` : "Welcome"}
        </div>
      </div>

      {/* Nav */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        padding: "1.8rem 3rem", display: "flex", alignItems: "center", justifyContent: "space-between",
        opacity: loaded ? 1 : 0, transition: "opacity 1s ease 0.3s",
      }}>
        <a href="#" style={{ fontFamily: DISPLAY, fontSize: "1.2rem", fontWeight: 300, letterSpacing: "0.4em", textTransform: "uppercase" }}>Frame</a>
        <ul className="nav-links" style={{ display: "flex", gap: "2.5rem", listStyle: "none" }}>
          {["Studio", "Services", "Work"].map(l => (
            <li key={l}><a href={`#${l.toLowerCase()}`} style={{ fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED }}>{l}</a></li>
          ))}
        </ul>
        <a className="nav-cta" href="#cta" style={{ fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD, border: `1px solid ${GOLD_DIM}`, padding: "0.55rem 1.4rem" }}>
          Start a project
        </a>
      </nav>

      {/* Progress line */}
      <div style={{ position: "fixed", top: 0, left: 0, height: 1, width: `${pageProgress * 100}%`, background: GOLD, zIndex: 150, opacity: loaded ? 1 : 0, transition: "opacity 0.5s" }} />

      {/* Scroll track */}
      <div ref={trackRef} style={{ position: "relative", height: "500vh" }}>
        <div style={{ position: "sticky", top: 0, width: "100%", height: "100vh", overflow: "hidden" }}>
          <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: `radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(12,12,12,0.5) 100%),
                         linear-gradient(to bottom, rgba(12,12,12,0.55) 0%, transparent 20%, transparent 60%, rgba(12,12,12,0.9) 100%)`,
          }} />

          {/* Reel counter */}
          <div className="reel-ctr" style={{
            position: "absolute", top: "50%", right: "3rem", transform: "translateY(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem",
            pointerEvents: "none", opacity: loaded ? 1 : 0, transition: "opacity 0.6s ease 0.8s",
          }}>
            <div style={{ fontFamily: DISPLAY, fontSize: "0.9rem", fontWeight: 300, letterSpacing: "0.15em", color: MUTED, fontVariantNumeric: "tabular-nums" }}>
              {String(frameIdx).padStart(3, "0")}
            </div>
            <div style={{ width: 1, height: 80, background: BORDER, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: `${progress * 100}%`, background: GOLD }} />
            </div>
            <div style={{ fontFamily: DISPLAY, fontSize: "0.9rem", fontWeight: 300, letterSpacing: "0.15em", color: MUTED }}>299</div>
          </div>

          {/* Text scenes */}
          {SCENES.map((scene, i) => (
            <SceneText key={i} scene={scene} visible={i === activeScene && loaded} />
          ))}

          {/* Scroll hint */}
          <div style={{
            position: "absolute", bottom: "2rem", left: "50%", transform: "translateX(-50%)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem",
            pointerEvents: "none",
            opacity: loaded && !scrollGone ? 1 : 0,
            transition: scrollGone ? "opacity 0.3s" : "opacity 0.6s ease 1.2s",
          }}>
            <div style={{ width: 1, height: 40, background: `linear-gradient(to bottom, ${GOLD}, transparent)`, animation: "line-drop 2s ease-in-out infinite" }} />
            <span style={{ fontSize: "0.55rem", letterSpacing: "0.3em", textTransform: "uppercase", color: MUTED }}>Scroll</span>
          </div>
        </div>
      </div>

      {/* About */}
      <div id="studio" style={{ borderTop: `1px solid ${BORDER}` }}>
        <div className="about-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6rem", alignItems: "center", padding: "10rem 3rem", maxWidth: 1200, margin: "0 auto" }}>
          <Reveal>
            <div style={{ fontFamily: DISPLAY, fontSize: "clamp(2.5rem,4vw,3.8rem)", fontWeight: 300, lineHeight: 1.15, letterSpacing: "-0.01em" }}>
              Every frame is a<br /><em>deliberate</em><br />choice.
            </div>
          </Reveal>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <Reveal delay={100}><p style={{ fontSize: "0.85rem", lineHeight: 1.9, color: MUTED, fontWeight: 300 }}><strong style={{ color: TEXT, fontWeight: 400 }}>Frame</strong> is a boutique cinematic studio built for brands that refuse to blend in. We work with a small number of partners each year — giving each project the focus it deserves.</p></Reveal>
            <Reveal delay={200}><p style={{ fontSize: "0.85rem", lineHeight: 1.9, color: MUTED, fontWeight: 300 }}>From concept to color grade, every decision is made with <strong style={{ color: TEXT, fontWeight: 400 }}>intention</strong>. We don't produce content. We craft visual identities that move people.</p></Reveal>
            <Reveal delay={300}><p style={{ fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase", color: GOLD }}>Jakarta · Singapore · Available worldwide</p></Reveal>
          </div>
        </div>
      </div>

      {/* Services */}
      <div id="services" style={{ padding: "8rem 3rem", maxWidth: 1200, margin: "0 auto", borderTop: `1px solid ${BORDER}` }}>
        <div className="svc-header" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4rem", marginBottom: "5rem", alignItems: "end" }}>
          <div>
            <Reveal><Eyebrow>What we do</Eyebrow></Reveal>
            <Reveal delay={100}><h2 style={{ fontFamily: DISPLAY, fontSize: "clamp(2rem,3.5vw,3rem)", fontWeight: 300, lineHeight: 1.2, marginTop: "1rem" }}>Precision at<br />every stage.</h2></Reveal>
          </div>
          <Reveal delay={200}><p style={{ fontSize: "0.8rem", lineHeight: 1.9, color: MUTED, fontWeight: 300 }}>We operate across the full production pipeline — from story architecture and direction through to the final grade.</p></Reveal>
        </div>
        <div className="svc-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: BORDER }}>
          {[
            { num: "I",   name: "Direction & Concept",  body: "Story architecture and visual language that gives your film a coherent identity before a single frame is shot." },
            { num: "II",  name: "Production & Capture", body: "On-location and studio production with cinema-grade equipment. We shoot with the grade in mind." },
            { num: "III", name: "Edit & Color",         body: "Post-production that elevates raw material. Pacing, sound design, and color grading that turn footage into feeling." },
          ].map((s, i) => <ServiceCard key={i} num={s.num} name={s.name} body={s.body} delay={i * 100} />)}
        </div>
      </div>

      {/* Stats */}
      <div style={{ padding: "8rem 3rem", borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}`, background: SURFACE }}>
        <div className="stats-grid" style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "3rem" }}>
          <StatItem num="47" suffix="+" label="Films produced"   delay={0}   />
          <StatItem num="12" suffix="M" label="Combined views"   delay={100} />
          <StatItem num="6"  suffix="yr" label="In the craft"    delay={200} />
          <StatItem num="3"  suffix="×" label="Award-recognised" delay={300} />
        </div>
      </div>

      {/* Work */}
      <div id="work" style={{ padding: "8rem 3rem", maxWidth: 1200, margin: "0 auto", borderTop: `1px solid ${BORDER}` }}>
        <Reveal><Eyebrow>Selected work</Eyebrow></Reveal>
        <Reveal delay={100}><h2 style={{ fontFamily: DISPLAY, fontSize: "clamp(2rem,3.5vw,3rem)", fontWeight: 300, margin: "1rem 0 4rem" }}>Recent projects.</h2></Reveal>
        <div className="work-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          <WorkCard canvasRef={wc0} client="Brand Film · 2024"  title="Global Tower — Brand Anthem" featured />
          <WorkCard canvasRef={wc1} client="Commercial · 2024"  title="Dusk to Dawn" />
          <WorkCard canvasRef={wc2} client="Documentary · 2023" title="The Architecture of Light" />
        </div>
      </div>

      {/* Quote */}
      <div style={{ padding: "10rem 3rem", maxWidth: 900, margin: "0 auto", textAlign: "center", borderTop: `1px solid ${BORDER}` }}>
        <Reveal><div style={{ fontFamily: DISPLAY, fontSize: "6rem", color: GOLD, lineHeight: 0.5, marginBottom: "2rem", opacity: 0.4 }}>&#8220;</div></Reveal>
        <Reveal delay={100}><p style={{ fontFamily: DISPLAY, fontSize: "clamp(1.4rem,2.5vw,2rem)", fontWeight: 300, fontStyle: "italic", lineHeight: 1.5, marginBottom: "2.5rem" }}>They didn't just deliver a video. They handed us back our story — told in a way we never could have imagined ourselves.</p></Reveal>
        <Reveal delay={200}><div style={{ fontSize: "0.65rem", letterSpacing: "0.25em", textTransform: "uppercase", color: GOLD }}>— Creative Director, Arco Group</div></Reveal>
      </div>

      {/* CTA */}
      <div id="cta" style={{ padding: "12rem 3rem", textAlign: "center", background: SURFACE, borderTop: `1px solid ${BORDER}` }}>
        <Reveal><Eyebrow>Ready to begin?</Eyebrow></Reveal>
        <Reveal delay={100}><h2 style={{ fontFamily: DISPLAY, fontSize: "clamp(3rem,7vw,6rem)", fontWeight: 300, lineHeight: 1.05, letterSpacing: "-0.01em", margin: "2rem 0 3rem" }}>Let's make<br />something <em>lasting.</em></h2></Reveal>
        <Reveal delay={200}><a href="mailto:hello@frame.studio" style={{ display: "inline-block", padding: "1.1rem 3rem", border: `1px solid ${GOLD}`, color: GOLD, fontSize: "0.7rem", letterSpacing: "0.25em", textTransform: "uppercase", fontFamily: BODY }}>Begin a conversation</a></Reveal>
      </div>

      {/* Footer */}
      <footer style={{ padding: "3rem", borderTop: `1px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: DISPLAY, fontSize: "1rem", fontWeight: 300, letterSpacing: "0.4em", color: MUTED }}>Frame</div>
        <div style={{ fontSize: "0.6rem", letterSpacing: "0.15em", color: "rgba(245,240,232,0.2)" }}>© 2025 Frame Studio. All rights reserved.</div>
        <ul style={{ display: "flex", gap: "2rem", listStyle: "none" }}>
          {["Instagram", "Vimeo", "LinkedIn"].map(l => (
            <li key={l}><a href="#" style={{ fontSize: "0.6rem", letterSpacing: "0.2em", textTransform: "uppercase", color: MUTED }}>{l}</a></li>
          ))}
        </ul>
      </footer>
    </>
  );
}
