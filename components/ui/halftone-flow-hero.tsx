"use client";

import * as React from "react";

export type HalftonePalette = { ground: string; flow: string; hot: string; text: string };
export const HALFTONE_PALETTES = {
  ember: { ground: "#110d0b", flow: "#d9521d", hot: "#ffb27c", text: "#fbf3ea" },
  cobalt: { ground: "#070a16", flow: "#3360f2", hot: "#a8c0ff", text: "#eef2ff" },
  jade: { ground: "#06110d", flow: "#1f9a6b", hot: "#a6f0c8", text: "#ecfbf3" },
} satisfies Record<string, HalftonePalette>;
export type HalftonePaletteName = keyof typeof HALFTONE_PALETTES;
type Props = { badge?: string; title?: string; description?: React.ReactNode; palette?: HalftonePaletteName | HalftonePalette; dotSize?: number; height?: string; className?: string; children?: React.ReactNode };

const vertex = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const fragment = `precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform float uHover; uniform float uCell;
uniform vec3 uGround; uniform vec3 uFlow; uniform vec3 uHot;
float flow(vec2 p,float t){vec2 w=p*2.;for(int i=1;i<6;i++){float fi=float(i);w+=vec2(.85/fi*sin(fi*w.y*1.2+t*.42+fi*2.3),.7/fi*cos(fi*w.x*1.05-t*.31+fi*1.1));}float b=.5+.5*sin(w.x*2.6-w.y*1.7);return smoothstep(.15,1.,pow(b,2.2));}
void main(){float a=.5236;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));vec2 px=R*gl_FragCoord.xy;vec2 cc=(floor(px/uCell)+.5)*uCell;vec2 cs=(cc*R-.5*uRes)/uRes.y;vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y;float I=flow(cs,uTime);float md=length(cs-uMouse);I=clamp(I+uHover*.85*exp(-md*md*10.),0.,1.);float r=sqrt(I)*.54*uCell;float dotm=1.-smoothstep(r-1.,r+.6,length(px-cc));vec3 col=uGround+uFlow*flow(p,uTime)*.16;col=mix(col,mix(uFlow,uHot,smoothstep(.7,1.,I)*.85),dotm);vec2 uv=gl_FragCoord.xy/uRes;col*=mix(.6,1.,smoothstep(1.1,.3,length((uv-.5)*vec2(1.,1.25))));gl_FragColor=vec4(col,1.);}`;
const rgb = (hex: string) => { const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map(c => c+c).join("") : h, 16); return [(n >> 16 & 255)/255, (n >> 8 & 255)/255, (n & 255)/255] as const; };

export default function HalftoneFlowHero({ badge = "Answers worth exploring", title = "Good questions\n*go further.*", description, palette = "ember", dotSize = 7, height = "calc(100svh - 5rem)", className = "", children }: Props) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [webglReady, setWebglReady] = React.useState(false);
  const pal = typeof palette === "string" ? HALFTONE_PALETTES[palette] : palette;
  React.useEffect(() => {
    const cv = canvas.current; if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false }); if (!gl) return;
    const shader = (type: number, source: string) => { const s = gl.createShader(type); if (!s) return null; gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; } return s; };
    const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment), program = gl.createProgram();
    if (!vs || !fs || !program) return;
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return; gl.useProgram(program);
    setWebglReady(true);
    const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(program, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (name: string) => gl.getUniformLocation(program, name); const reduce = window.matchMedia("(prefers-reduced-motion: reduce)"); let frame = 0, visible = true; const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, hover: 0, targetHover: 0 };
    const draw = (now: number) => { const dpr = Math.min(2, window.devicePixelRatio || 1); const rect = cv.getBoundingClientRect(); const w = Math.max(1, Math.round(rect.width*dpr)), h = Math.max(1, Math.round(rect.height*dpr)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0,0,w,h); } gl.uniform2f(u("uRes"),w,h); gl.uniform1f(u("uTime"),reduce.matches ? 4 : now/1000+4); mouse.x += (mouse.targetX - mouse.x) * .08; mouse.y += (mouse.targetY - mouse.y) * .08; mouse.hover += (mouse.targetHover - mouse.hover) * .06; gl.uniform2f(u("uMouse"),mouse.x,mouse.y); gl.uniform1f(u("uHover"),reduce.matches ? 0 : mouse.hover); gl.uniform1f(u("uCell"),Math.max(3,dotSize)*dpr); gl.uniform3f(u("uGround"),...rgb(pal.ground)); gl.uniform3f(u("uFlow"),...rgb(pal.flow)); gl.uniform3f(u("uHot"),...rgb(pal.hot)); gl.drawArrays(gl.TRIANGLES,0,3); };
    const loop = (now: number) => { draw(now); if (visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(loop); };
    const sync = () => { cancelAnimationFrame(frame); draw(performance.now()); if (visible && !document.hidden && !reduce.matches) frame = requestAnimationFrame(loop); };
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); if (!r.height) return; mouse.targetX = (e.clientX-r.left-r.width/2)/r.height; mouse.targetY = (r.height/2-(e.clientY-r.top))/r.height; mouse.targetHover = 1; }; const leave = () => { mouse.targetHover = 0; };
    const card = cv.parentElement!; card.addEventListener("pointermove", move); card.addEventListener("pointerleave", leave); const ro = new ResizeObserver(sync); ro.observe(cv); const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }); io.observe(cv); document.addEventListener("visibilitychange", sync); reduce.addEventListener("change", sync); sync();
    return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", sync); reduce.removeEventListener("change", sync); card.removeEventListener("pointermove",move); card.removeEventListener("pointerleave",leave); gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
  }, [pal.ground, pal.flow, pal.hot, dotSize]);
  return <section className={`halftone-root ${className}`} style={{ minHeight: height, "--hf-ground": pal.ground, "--hf-flow": pal.flow, "--hf-hot": pal.hot, "--hf-text": pal.text } as React.CSSProperties}><div className={`halftone-card${webglReady ? "" : " halftone-card-fallback"}`} onPointerMove={(event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
  }}><canvas ref={canvas} className="halftone-canvas" aria-hidden="true"/><div className="halftone-scrim"/><div className="halftone-content" data-enter>{badge && <span className="halftone-badge"><i/>{badge}</span>}<h1>{title.split("\n").map((line, i) => <span key={i}>{line.split("*").map((part,j) => j % 2 ? <em key={j}>{part}</em> : part)}</span>)}</h1>{description && <p className="halftone-description">{description}</p>}{children}</div></div></section>;
}
