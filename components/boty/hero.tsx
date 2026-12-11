"use client"

import Image from "next/image"
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import {
  ArrowLeft, ArrowRight, Braces, ChartColumn, CodeXml, Cpu, Database, GitBranch, Globe,
  LayoutTemplate, Monitor, MousePointer2, Receipt, ScanLine, Search, ShoppingCart, Smartphone, Terminal,
  type LucideIcon,
} from "lucide-react"
import { useLanguage } from "@/components/boty/language-context"
import { orbitron, spaceGrotesk } from "@/lib/tech-fonts"

// Flavour-slider hero: one photo per slide, a full-bleed colour, a huge word behind the photo and
// floating dev icons around it. The hero ignores the light/dark theme on purpose (see WARNA.md).
// Piece = [icon, x %, y %, size vmin, rotation deg]. The last two pieces of each slide are the big blurred corner ones.
type Piece = [LucideIcon, number, number, number, number]
type Slide = { photo: string; bg: string; word: [string, string]; tab: [string, string]; pieces: Piece[] }

const slides: Slide[] = [
  {
    photo: "/images/profile/kartun-developer.png",
    bg: "#2F9B45", // Pandan
    word: ["DEVELOPER", "DEVELOPER"],
    tab: ["Developer", "Developer"],
    pieces: [
      [CodeXml, 24, 20, 7, -8], [Terminal, 68, 24, 6.5, 6], [Braces, 18, 52, 7.5, -12], [GitBranch, 82, 50, 7, 14], [Cpu, 67, 66, 6.5, 8],
      [CodeXml, -2, 68, 17, -10], [Braces, 88, 5, 14, 12],
    ],
  },
  {
    photo: "/images/profile/kartun-website.png",
    bg: "#FF5B1A", // brand orange
    word: ["WEBSITE", "WEBSITE"],
    tab: ["Website", "Website"],
    pieces: [
      [Globe, 24, 19, 7, 0], [LayoutTemplate, 68, 24, 7, 8], [MousePointer2, 19, 52, 6.5, -14], [Smartphone, 82, 49, 7, 12], [Search, 66, 66, 6.5, -6],
      [Monitor, -2, 68, 17, -8], [Globe, 88, 5, 14, 10],
    ],
  },
  {
    photo: "/images/profile/33.png",
    bg: "#2B1B13", // Espresso
    word: ["SISTEM", "SYSTEMS"],
    tab: ["Sistem", "Systems"],
    pieces: [
      [Database, 24, 20, 7, -6], [ShoppingCart, 68, 23, 7, 8], [Receipt, 19, 52, 7, -12], [ScanLine, 82, 50, 6.5, 10], [ChartColumn, 66, 66, 7, -8],
      [Database, -2, 68, 17, -8], [Receipt, 88, 5, 14, 14],
    ],
  },
]

// Wipe coverage measured from the reference (time fraction -> covered fraction): slow start, rush, long soft settle.
// Driven per frame in JS because Chrome does not reliably paint CSS clip-path keyframes.
const T = [0, 0.031, 0.134, 0.206, 0.278, 0.34, 0.412, 0.485, 0.546, 0.583, 0.62, 0.69, 0.79, 0.85, 0.93, 1]
const C = [0, 0.006, 0.012, 0.023, 0.047, 0.07, 0.105, 0.158, 0.246, 0.55, 0.825, 0.9, 0.94, 0.956, 0.975, 1]
function cover(t: number) {
  let k = 1
  while (T[k] < t) k++
  const f = (t - T[k - 1]) / (T[k] - T[k - 1])
  return C[k - 1] + (C[k] - C[k - 1]) * f * f * (3 - 2 * f) // smoothstep between measured points
}
// Parallax: icons travel farther than the word, the photo least.
const FACTOR = { word: 0.4, photo: 0.15, pieces: 0.55, corner: 0.75 }

export function Hero() {
  const { language } = useLanguage()
  const lang = language === "en" ? 1 : 0
  const [cur, setCur] = useState(0)
  const [intro, setIntro] = useState(true)
  const lastTouch = useRef(0)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const slideEls = useRef<(HTMLDivElement | null)[]>([])
  const driftEls = useRef<(HTMLDivElement | null)[]>([])
  const pending = useRef<{ from: number; dir: number } | null>(null)
  const busy = useRef(false)

  const go = (target: number, dir: number, byUser = true) => {
    if (busy.current || target === cur) return
    if (byUser) lastTouch.current = Date.now()
    pending.current = { from: cur, dir }
    setCur(target)
  }
  const step = (dir: number, byUser = true) => go((cur + dir + slides.length) % slides.length, dir, byUser)

  // Hidden slides are never painted, so their photos would decode on first show and blink. Decode them up front.
  useEffect(() => {
    slideEls.current.forEach((el) => el?.querySelectorAll("img").forEach((img) => img.decode().catch(() => {})))
  }, [])

  // Every slide stays mounted, and one per-frame loop runs a change:
  // the old slide is wiped from one edge while its content drifts away (970 ms, measured curve),
  // and the new slide's layers glide in with parallax (start 400 ms, 750 ms ease-out). The intro is the glide alone.
  // Layout effect + first frame applied synchronously: React has just hidden the old slide and shown the new one
  // at rest, so anything later than this would paint one wrong frame (the blink).
  useLayoutEffect(() => {
    const p = pending.current
    const old = p ? slideEls.current[p.from] : null
    const drift = p ? driftEls.current[p.from] : null
    const dir = p?.dir ?? 1
    const layers = [...(slideEls.current[cur]?.querySelectorAll<HTMLElement>("[data-f]") ?? [])]
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const [delay, dur] = p ? [400, 750] : [0, 900]
    const total = Math.max(delay + dur, p ? 970 : 0)
    if (old) {
      old.style.visibility = "visible"
      old.style.zIndex = "2"
    }
    busy.current = true
    const start = performance.now()
    let raf = 0
    const frame = (now: number) => {
      const e = reduce ? total : now - start
      if (old && drift) {
        const c = cover(Math.min(1, e / 970)) * 100
        old.style.clipPath = dir > 0 ? `inset(0 ${c}% 0 0)` : `inset(0 0 0 ${c}%)`
        drift.style.transform = `translate3d(${-dir * c * 0.14}%, 0, 0)`
      }
      const t = Math.min(1, Math.max(0, (e - delay) / dur))
      const k = 1 - (1 - t) ** 4 // easeOutQuart: quick start, long gentle landing
      for (const l of layers) l.style.transform = t >= 1 ? "" : `translate3d(${dir * (1 - k) * Number(l.dataset.f) * 100}%, 0, 0)`
      if (e < total) {
        raf = requestAnimationFrame(frame)
        return
      }
      if (old && drift) {
        old.style.visibility = "hidden"
        old.style.zIndex = "1"
        old.style.clipPath = ""
        drift.style.transform = ""
      }
      pending.current = null
      busy.current = false
      if (!p) setIntro(false)
    }
    frame(start)
    return () => cancelAnimationFrame(raf) // dev StrictMode re-runs this effect; pending survives so the re-run is identical
  }, [cur])

  // Autoplay every 4 s, paused for 6 s after any click, tap or swipe.
  const next = useRef(() => {})
  next.current = () => step(1, false)
  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden && Date.now() - lastTouch.current > 6000) next.current()
    }, 4000)
    return () => clearInterval(id)
  }, [])

  // Before the intro runs (server render), the first slide's layers already sit at their start offsets
  const startAt = (i: number, f: number): CSSProperties | undefined =>
    intro && i === 0 ? { transform: `translate3d(${f * 100}%, 0, 0)` } : undefined

  return (
    // on-media: light text tokens; the slide colours below are fixed brand colours in both themes
    <section
      className="on-media relative h-[100dvh] w-full touch-pan-y select-none overflow-hidden"
      style={{ background: slides[cur].bg }}
      onPointerDown={(e) => { pointer.current = { x: e.clientX, y: e.clientY } }}
      onPointerUp={(e) => {
        const p = pointer.current
        pointer.current = null
        if (!p) return
        const dx = e.clientX - p.x
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - p.y)) step(dx < 0 ? 1 : -1)
      }}
    >
      <h1 className="sr-only">Adi Putra Waruwu, Web Developer Medan &amp; Jasa Pembuatan Website dan Aplikasi</h1>

      {slides.map((s, i) => {
        const word = s.word[lang]
        return (
          <div
            key={i}
            ref={(el) => { slideEls.current[i] = el }}
            aria-hidden={i !== cur}
            className="absolute inset-0 overflow-hidden"
            style={{ background: s.bg, zIndex: 1, visibility: i === cur ? "visible" : "hidden" }}
          >
            <div ref={(el) => { driftEls.current[i] = el }} className="absolute inset-0 will-change-transform">
              {/* Huge word behind the photo, sized to fit the width */}
              <div data-f={FACTOR.word} className="absolute inset-x-0 top-[38%] -translate-y-1/2 text-center lg:top-[40%]" style={startAt(i, FACTOR.word)}>
                <span
                  aria-hidden="true"
                  className={`${orbitron.className} block whitespace-nowrap font-black leading-none text-white`}
                  style={{ fontSize: `min(${92 / (word.length * 0.95)}vw, 30vh)` }}
                >
                  {word}
                </span>
              </div>

              {/* Photo, bottom-anchored with a soft fade */}
              <div data-f={FACTOR.photo} className="absolute inset-0" style={startAt(i, FACTOR.photo)}>
                <div
                  className="absolute bottom-0 left-1/2 h-[74%] w-[min(92vw,620px)] -translate-x-1/2 lg:h-[82%]"
                  style={{ maskImage: "linear-gradient(to bottom, black 78%, transparent 99%)", WebkitMaskImage: "linear-gradient(to bottom, black 78%, transparent 99%)" }}
                >
                  <Image src={s.photo} alt="Adi Putra Waruwu" fill priority sizes="(max-width: 1023px) 92vw, 620px" className="object-contain object-bottom" />
                </div>
              </div>

              {/* Floating icons: five sharp, then two big blurred corner ones */}
              {[s.pieces.slice(0, 5), s.pieces.slice(5)].map((group, g) => (
                <div key={g} data-f={g ? FACTOR.corner : FACTOR.pieces} aria-hidden="true" className="pointer-events-none absolute inset-0" style={startAt(i, g ? FACTOR.corner : FACTOR.pieces)}>
                  {group.map(([Icon, x, y, size, rot], k) => {
                    const n = g * 5 + k
                    return (
                      <Icon
                        key={k}
                        strokeWidth={1.5}
                        className={`absolute text-white ${g ? "opacity-60 blur-[6px]" : "opacity-90"} ${k > 0 && !g ? "max-sm:hidden" : ""}`}
                        style={{
                          left: `${x}%`, top: `${y}%`, width: `${size}vmin`, height: `${size}vmin`,
                          "--r": `${rot}deg`,
                          // ponytail: pseudo-random from the index keeps server and client markup identical
                          animation: `hero-bob ${3.2 + ((n * 7) % 10) * 0.18}s ease-in-out ${-((n * 3) % 8) / 2}s infinite alternate`,
                        } as CSSProperties}
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {/* Soft scrim so the controls stay readable over the photo */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-56 bg-gradient-to-t from-black/35 to-transparent" />

      {/* Bottom controls; sits above the mobile bottom nav */}
      <div className={`${spaceGrotesk.className} absolute inset-x-0 bottom-28 z-10 flex items-end justify-between px-3 text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.25)] sm:px-8 lg:bottom-8`}>
        <button type="button" onClick={() => step(-1)} aria-label={lang ? "Previous slide" : "Slide sebelumnya"} className="grid h-12 w-12 place-items-center rounded-full transition hover:bg-white/10">
          <ArrowLeft className="h-6 w-6" strokeWidth={1.75} />
        </button>

        <div className="flex flex-col items-center gap-3">
          <div className="flex gap-5 text-sm sm:gap-8 sm:text-base">
            {slides.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i, i > cur ? 1 : -1)}
                aria-current={i === cur}
                className={`relative py-1 transition-opacity ${i === cur ? "opacity-100" : "opacity-70 hover:opacity-100"}`}
              >
                {s.tab[lang]}
                <span className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded-full bg-white transition-transform duration-500 ${i === cur ? "scale-x-100" : "scale-x-0"}`} />
              </button>
            ))}
          </div>
          <a href="#kontak" className="px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em] sm:text-base">
            {lang ? "Contact me" : "Hubungi saya"}
          </a>
        </div>

        <button type="button" onClick={() => step(1)} aria-label={lang ? "Next slide" : "Slide berikutnya"} className="grid h-12 w-12 place-items-center rounded-full transition hover:bg-white/10">
          <ArrowRight className="h-6 w-6" strokeWidth={1.75} />
        </button>
      </div>
    </section>
  )
}
