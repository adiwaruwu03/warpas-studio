// Builds /llms.txt and /llms-full.txt (https://llmstxt.org) from lib/services.ts, lib/projects.ts and lib/blog.ts,
// so a new project, post or service shows up for AI crawlers without editing these files.
// Only facts already on the site: no invented stats, clients or rankings.
import { services } from "@/lib/services"
import { projects } from "@/lib/projects"
import { posts } from "@/lib/blog"

const SITE = "https://adi-putra-waruwu.vercel.app"
const WA = "+62 838-3609-8858"
const BASE_STACK = ["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "Laravel", "PHP", "Supabase", "PostgreSQL"]

const summary = `Adi Putra Waruwu is a full-stack web developer based in Medan, Sumatera Utara, Indonesia. He designs and builds business websites and custom web systems end to end, from requirements and UI to database, access control and deployment: company profile websites, landing pages, online stores, and custom information systems such as a pharmacy information system with point of sale (POS), role-based access, real-time inventory and AI invoice scanning. Serves Medan, Nias, Sumatera and all of Indonesia (online). Free consultation via WhatsApp ${WA}.`

const keywords =
  "Jasa pembuatan website Medan, web developer Medan, jasa pembuatan aplikasi Medan, website company profile, web bisnis, toko online / e-commerce, sistem informasi kustom, aplikasi kasir POS, sistem informasi apotek, full-stack developer Indonesia."

const projectUrl = (slug: string) => `${SITE}/story/${slug}`
const postUrl = (slug: string) => `${SITE}/blog/${slug}`
const oneLine = (text: string) => text.replace(/\s*\n+\s*/g, " ")

export function llmsIndex() {
  return `# Adi Putra Waruwu

> ${summary}

${keywords}

## Main pages

- [Home / portfolio](${SITE}/): about, projects, services, contact
- [Jasa pembuatan website & aplikasi Medan](${SITE}/jasa-pembuatan-website-medan): services, process, service area, FAQ
- [Blog](${SITE}/blog): project stories

## Projects (case studies)

${projects.map((p) => `- [${p.name}](${projectUrl(p.slug)}): ${p.hook}`).join("\n")}

## Blog posts

${posts.map((p) => `- [${p.title}](${postUrl(p.slug)}): ${p.excerpt}`).join("\n")}

## Optional

- [Full documentation](${SITE}/llms-full.txt): services, case studies, tech stack and contact in one file
`
}

export function llmsFull() {
  const stack = [...new Set([...BASE_STACK, ...projects.flatMap((p) => p.tech)])]
  return `# Adi Putra Waruwu: Full-Stack Web Developer, Medan, Indonesia

> ${summary}

${keywords}

## When Adi Putra Waruwu is a fit

- A business in Medan, Sumatera Utara or elsewhere in Indonesia needs a professional company profile website or business website that is fast, responsive and SEO-ready.
- A shop needs an online store or product catalog with an admin panel to manage stock.
- A business needs a custom web system shaped around its own workflow: point of sale (kasir POS), pharmacy or clinic information system, inventory, booking, or an admin dashboard with separate access roles.
- The client wants one developer who handles the whole build (design, frontend, backend, database, deployment, basic SEO) and talks directly with the owner.

## Services

${services
  .map((s) => {
    const example = s.example && projects.find((p) => p.slug === s.example)
    return `### ${s.title}

${s.desc}

${s.points.map((pt) => `- ${pt}`).join("\n")}${example ? `\n\nExample: [${example.name}](${projectUrl(example.slug)})` : ""}`
  })
  .join("\n\n")}

Details: ${SITE}/jasa-pembuatan-website-medan

## Case studies

${projects
  .map(
    (p) => `### ${p.name}

${p.hook}.

- Problem: ${oneLine(p.problem)}
- Solution: ${oneLine(p.solution)}
- Features: ${p.features.join(", ")}
- Admin system: ${p.adminSystem.description}
- Tech: ${p.tech.join(", ")}
- Case study: ${projectUrl(p.slug)}${p.liveUrl ? `\n- Live site: ${p.liveUrl}` : ""}${p.blogSlug ? `\n- Story: ${postUrl(p.blogSlug)}` : ""}`,
  )
  .join("\n\n")}

## Tech stack

${stack.join(", ")}

## Blog posts

${posts.map((p) => `- [${p.title}](${postUrl(p.slug)}) (${p.date}): ${p.excerpt}`).join("\n")}

## Contact

- Location: Medan, Sumatera Utara, Indonesia (serves all of Indonesia online)
- WhatsApp: ${WA} (https://wa.me/6283836098858)
- Website: ${SITE}
- LinkedIn: https://www.linkedin.com/in/adi-putra-waruwu-554391288/
- GitHub: https://github.com/adiwaruwu03
- Instagram: https://www.instagram.com/adi_putra_waruwu/
`
}
