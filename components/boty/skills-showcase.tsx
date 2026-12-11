"use client"

import Image from "next/image"
import { useEffect, useState, type CSSProperties, type ReactNode } from "react"
import { useLanguage } from "@/components/boty/language-context"
import { orbitron, playfair, spaceGrotesk } from "@/lib/tech-fonts"

// Full-width "Keahlian Saya" scene, styled like the hero: a full-bleed brand colour that changes
// every few seconds, a huge word behind the illustration, white cloud speech bubbles and floating
// tech logos. Like the hero it ignores the light/dark theme (fixed colours, see WARNA.md), and the
// nav turns transparent over it (data-nav-media, see header.tsx).
//
// To add, remove or edit a bubble, change the arrays below. Nothing else needs to change.
// - text: [Indonesian, English]
// - pos: Tailwind classes for the desktop position over the picture (lg: only), in % of the picture.
//   On phones and tablets the bubbles flow under the picture instead, in array order.
// - delay: seconds; a different delay per bubble keeps them from floating in step.
// Write every class in full (e.g. "lg:left-[4%]"), Tailwind cannot see classes built from pieces.

type Text = [string, string]

// Background colour + word behind the picture, cycled every 4 s (same brand colours as the hero)
const scenes: { bg: string; word: Text }[] = [
  { bg: "#FF5B1A", word: ["KEAHLIAN", "SKILLS"] }, // brand orange
  { bg: "#2F9B45", word: ["FRONTEND", "FRONTEND"] }, // Pandan
  { bg: "#2B1B13", word: ["DEPLOY", "DEPLOY"] }, // Espresso
]

// Cloud bubbles. tail: which side the little thought circles trail to (toward the figure).
const clouds: {
  id: string
  title: Text
  items?: Text[]
  body?: Text
  pos: string
  tail: "left" | "right"
  delay: number
}[] = [
  {
    id: "expertise",
    title: ["Keahlian Saya", "My Expertise"],
    items: [
      ["Frontend Dev (Modern & Elegan)", "Frontend Dev (Modern & Elegant)"],
      ["Responsive Design & UI/UX", "Responsive Design & UI/UX"],
      ["Teknologi Terkini & Performance", "Modern Tech & Performance"],
      ["Pemahaman & Pemanfaatan AI", "AI Literacy & Tools"],
    ],
    pos: "lg:left-[3%] lg:top-[40%] lg:w-[25%]",
    tail: "right",
    delay: 0,
  },
  {
    id: "fullstack",
    title: ["Dari Ide hingga Online", "From Idea to Launch"],
    items: [
      ["Automation Workflow (n8n)", "Automation Workflow (n8n)"],
      ["GitHub (Personal & Team Collaboration)", "GitHub (Personal & Team Collaboration)"],
      ["Web SEO & Optimization", "Web SEO & Optimization"],
      ["End-to-End Web Build hingga Online", "End-to-End Web Build to Launch"],
      ["Business Flow & Deployment", "Business Flow & Deployment"],
    ],
    pos: "lg:right-[2.5%] lg:top-[34%] lg:w-[28%]",
    tail: "left",
    delay: -1.5,
  },
  {
    id: "learner",
    title: ["Pembelajar Cepat", "Fast Learner"],
    body: [
      "Saya selalu antusias mempelajari teknologi baru dan menerapkannya dalam proyek nyata.",
      "I am always enthusiastic about learning new technologies and applying them in real projects.",
    ],
    pos: "lg:left-[3%] lg:top-[6%] lg:w-[19%]",
    tail: "right",
    delay: -2.5,
  },
  {
    id: "collab",
    title: ["Kolaborasi", "Collaboration"],
    body: ["Terbuka untuk kerja tim.", "A team player."],
    pos: "lg:right-[3%] lg:top-[8%] lg:w-[15%]",
    tail: "left",
    delay: -3.5,
  },
  {
    id: "multimedia",
    title: ["Multimedia", "Multimedia"],
    items: [
      ["Setting Sound System", "Sound System Setup"],
      ["Live Streaming & Podcast", "Live Streaming & Podcasts"],
      ["OBS Studio & Alat Broadcast", "OBS Studio & Broadcast Gear"],
    ],
    pos: "lg:right-[3%] lg:top-[71%] lg:w-[21%]",
    tail: "left",
    delay: -0.8,
  },
]

// logo: an SVG file in public/logos/ (from devicon). New tech: drop its SVG there and add a line.
// Desktop layout: two arcs over the head, three logos low on the sides.
const techBubbles: { id: string; text: string; logo: string; pos: string; delay: number }[] = [
  // Left arc over the head
  { id: "node", text: "Node.js", logo: "nodejs-original", pos: "lg:left-[22%] lg:top-[15%]", delay: -0.4 },
  { id: "vercel", text: "Vercel", logo: "vercel-original", pos: "lg:left-[25.5%] lg:top-[3%]", delay: -2.1 },
  { id: "css", text: "CSS", logo: "css3-original", pos: "lg:left-[29%] lg:top-[17%]", delay: -1.4 },
  { id: "github", text: "GitHub", logo: "github-original", pos: "lg:left-[32.5%] lg:top-[5%]", delay: -3 },
  { id: "vscode", text: "VS Code", logo: "vscode-original", pos: "lg:left-[36%] lg:top-[19%]", delay: -1.2 },
  // Right arc over the head
  { id: "docker", text: "Docker", logo: "docker-original", pos: "lg:right-[22%] lg:top-[15%]", delay: -1 },
  { id: "tailwind", text: "Tailwind CSS", logo: "tailwindcss-original", pos: "lg:right-[25.5%] lg:top-[3%]", delay: -3.4 },
  { id: "react", text: "React", logo: "react-original", pos: "lg:right-[29%] lg:top-[17%]", delay: -0.2 },
  { id: "n8n", text: "n8n", logo: "n8n-original", pos: "lg:right-[32.5%] lg:top-[5%]", delay: -2.6 },
  { id: "next", text: "Next.js", logo: "nextjs-original", pos: "lg:right-[36%] lg:top-[19%]", delay: -1.7 },
  // Left edge, beside the laptop
  { id: "js", text: "JavaScript", logo: "javascript-original", pos: "lg:left-[2%] lg:top-[66%]", delay: -0.8 },
  { id: "python", text: "Python", logo: "python-original", pos: "lg:left-[1.5%] lg:top-[80%]", delay: -0.6 },
  { id: "figma", text: "Figma", logo: "figma-original", pos: "lg:left-[7%] lg:top-[90%]", delay: -2.3 },
  // AI, over the desk
  { id: "openai", text: "ChatGPT", logo: "openai", pos: "lg:left-[46%] lg:top-[86%]", delay: -1.9 },
  { id: "claude", text: "Claude", logo: "claude", pos: "lg:left-[51.5%] lg:top-[90%]", delay: -0.3 },
  { id: "gemini", text: "Gemini", logo: "googlegemini", pos: "lg:left-[57%] lg:top-[86%]", delay: -2.8 },
  // Multimedia, next to its cloud
  { id: "obs", text: "OBS Studio", logo: "obsstudio", pos: "lg:right-[30%] lg:top-[82%]", delay: -1.1 },
]

const float = (delay: number, dur = 4.2): CSSProperties => ({
  animation: `bubble-float ${dur}s ease-in-out ${delay}s infinite alternate`,
})

// Scalloped white cloud: a rounded card with round puffs on every edge (sized from the card's width,
// so the outline stays even at any size) and a trail of shrinking circles, like a thought bubble.
// One drop-shadow on the whole shape, so the puffs show no seams.
const PUFFS = [
  "left-[2%] top-0 w-[26%] -translate-y-[38%]",
  "left-[24%] top-0 w-[32%] -translate-y-[45%]",
  "left-[52%] top-0 w-[27%] -translate-y-[38%]",
  "right-[0%] top-0 w-[22%] -translate-y-[30%]",
  "left-[0%] bottom-0 w-[24%] translate-y-[32%]",
  "left-[22%] bottom-0 w-[28%] translate-y-[40%]",
  "left-[48%] bottom-0 w-[26%] translate-y-[36%]",
  "right-[2%] bottom-0 w-[24%] translate-y-[30%]",
  "left-0 top-1/2 w-[22%] -translate-x-[28%] -translate-y-1/2",
  "right-0 top-1/2 w-[22%] translate-x-[28%] -translate-y-1/2",
]

function Cloud({ tail, children }: { tail: "left" | "right"; children: ReactNode }) {
  const right = tail === "right"
  return (
    <div className="relative [filter:drop-shadow(0_14px_24px_rgba(43,27,19,0.25))]">
      {PUFFS.map((c) => (
        <span key={c} aria-hidden="true" className={`absolute aspect-square rounded-full bg-white ${c}`} />
      ))}
      <span aria-hidden="true" className={`absolute -bottom-[14%] hidden aspect-square w-[7%] rounded-full bg-white lg:block ${right ? "right-[-6%]" : "left-[-6%]"}`} />
      <span aria-hidden="true" className={`absolute -bottom-[28%] hidden aspect-square w-[4%] rounded-full bg-white lg:block ${right ? "right-[-12%]" : "left-[-12%]"}`} />
      <div className="relative rounded-[2rem] bg-white px-6 py-5 text-[#2B1B13] lg:px-[8%] lg:py-[7%]">{children}</div>
    </div>
  )
}

// Phones and tablets: a few logos float on the picture (positions in % of the square crop),
// one cloud at a time below it, and every logo in a scrolling strip.
const MOBILE_LOGOS: [string, string][] = [
  ["react-original", "left-[5%] top-[14%]"],
  ["css3-original", "left-[15%] top-[34%]"],
  ["github-original", "left-[4%] top-[50%]"],
  ["nextjs-original", "right-[5%] top-[14%]"],
  ["n8n-original", "right-[15%] top-[34%]"],
  ["openai", "right-[4%] top-[50%]"],
]

function Logo({ logo, className = "" }: { logo: string; className?: string }) {
  return (
    <span className={`grid place-items-center rounded-full bg-white shadow-[0_10px_24px_rgba(43,27,19,0.22)] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVGs, nothing to optimize */}
      <img src={`/logos/${logo}.svg`} alt="" width={32} height={32} loading="lazy" className="h-[55%] w-[55%]" />
    </span>
  )
}

export function SkillsShowcase() {
  const { language } = useLanguage()
  const l = language === "en" ? 1 : 0
  // One counter drives everything: background/word (scene) and the phone cloud
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1)
    }, 4000)
    return () => clearInterval(id)
  }, [])

  const scene = scenes[tick % scenes.length]
  const word = scene.word[l]
  const cloudIdx = tick % clouds.length

  const cloudContent = (c: (typeof clouds)[number]) => (
    <>
      <h3 className={`${playfair.className} mb-1.5 text-xl leading-tight lg:text-[max(18px,1.55vw)]`}>{c.title[l]}</h3>
      {c.body && <p className="text-sm leading-6 text-[#2B1B13]/80 lg:text-[max(13px,1.02vw)] lg:leading-[1.55]">{c.body[l]}</p>}
      {c.items && (
        <ul className="space-y-1 text-sm leading-6 lg:text-[max(13px,1.02vw)] lg:leading-[1.6]">
          {c.items.map((it) => (
            <li key={it[0]} className="flex gap-2">
              <span aria-hidden="true" className="text-[#1E7434]">•</span>
              {it[l]}
            </li>
          ))}
        </ul>
      )}
    </>
  )

  return (
    // on-media: light text tokens. Colours are fixed in both themes, like the hero.
    // lg:pt keeps the top logos and clouds clear of the transparent nav.
    <section
      data-nav-media
      className={`on-media relative w-full overflow-hidden transition-colors duration-700 lg:pt-[6vw] ${spaceGrotesk.className}`}
      style={{ background: scene.bg }}
    >
      {/* Picture frame: a square crop around the figure on phones, the whole picture on desktop */}
      <div className="relative aspect-square w-full sm:aspect-[16/10] lg:aspect-[2720/1530]">
        {/* Huge word behind the picture; the key restarts its slide-in on every change */}
        <div aria-hidden="true" className="absolute inset-x-0 top-[34%] -translate-y-1/2 text-center lg:top-[30%]">
          <span
            key={word}
            className={`${orbitron.className} block animate-[word-in_0.8s_cubic-bezier(0.22,0.8,0.3,1)_both] whitespace-nowrap font-black leading-none text-white/90`}
            style={{ fontSize: `min(${88 / (word.length * 0.95)}vw, 26vh)` }}
          >
            {word}
          </span>
        </div>
        <Image
          src="/images/profile/kartun-meja.webp"
          alt={l ? "Illustration of Adi Putra Waruwu at his desk" : "Ilustrasi Adi Putra Waruwu di meja kerja"}
          fill
          sizes="(max-width: 1023px) 200vw, 100vw"
          className="object-cover object-[50%_100%] lg:object-contain lg:object-bottom"
        />

        {/* Phones and tablets: a few floating logos on the picture */}
        {MOBILE_LOGOS.map(([logo, pos], i) => (
          <div key={logo} aria-hidden="true" className={`absolute lg:hidden ${pos}`} style={float(-i * 0.7, 3.6 + (i % 3) * 0.4)}>
            <Logo logo={logo} className="h-11 w-11 sm:h-14 sm:w-14" />
          </div>
        ))}

        {/* Desktop: every cloud and logo placed over the picture */}
        <div className="hidden lg:contents">
          {clouds.map((c) => (
            <div key={c.id} className={`absolute ${c.pos}`} style={float(c.delay, 5)}>
              <Cloud tail={c.tail}>{cloudContent(c)}</Cloud>
            </div>
          ))}
          <ul className="contents">
            {techBubbles.map((t, i) => (
              <li key={t.id} className={`absolute ${t.pos}`} style={float(t.delay, 3.4 + (i % 4) * 0.4)}>
                <Logo logo={t.logo} className="h-[4.2vw] w-[4.2vw]" />
                <span className="sr-only">{t.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Phones and tablets: one cloud at a time (changes with the colour), dots to pick one */}
      <div className="px-8 pb-6 pt-12 lg:hidden">
        <div className="mx-auto flex min-h-[250px] max-w-sm items-center">
          <div key={cloudIdx} className="w-full animate-[word-in_0.7s_cubic-bezier(0.22,0.8,0.3,1)_both]">
            <Cloud tail={clouds[cloudIdx].tail}>{cloudContent(clouds[cloudIdx])}</Cloud>
          </div>
        </div>
        <div className="mt-4 flex justify-center gap-2">
          {clouds.map((c, i) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setTick(i)}
              aria-label={c.title[l]}
              aria-current={i === cloudIdx}
              className={`h-2 rounded-full bg-white transition-all ${i === cloudIdx ? "w-6" : "w-2 opacity-50"}`}
            />
          ))}
        </div>
      </div>

      {/* Phones and tablets: every logo in an endless strip (the list twice, moved by half) */}
      <div className="overflow-hidden pb-24 pt-6 lg:hidden">
        <ul className="flex w-max animate-[marquee_40s_linear_infinite] gap-4">
          {[...techBubbles, ...techBubbles].map((t, i) => (
            <li key={i} aria-hidden={i >= techBubbles.length} className="flex w-16 flex-col items-center gap-1.5">
              <Logo logo={t.logo} className="h-14 w-14" />
              <span className="whitespace-nowrap text-xs text-white">{t.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
