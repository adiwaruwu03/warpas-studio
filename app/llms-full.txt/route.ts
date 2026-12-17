import { llmsFull } from "@/lib/llms"

// Generated from lib/ data at build time, see lib/llms.ts
export const dynamic = "force-static"

export function GET() {
  return new Response(llmsFull(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
