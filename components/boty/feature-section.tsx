"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useLanguage } from "@/components/boty/language-context"
import { playfair, spaceGrotesk } from "@/lib/tech-fonts"

export type JourneyItem = { slug: string; title: string; date: string }

export function FeatureSection({ journey }: { journey: JourneyItem[] }) {
  const [isVideoVisible, setIsVideoVisible] = useState(false)
  const [headerVisible, setHeaderVisible] = useState(false)
  const videoSectionRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const { language } = useLanguage()
  const isEnglish = language === "en"


  useEffect(() => {
    const videoObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVideoVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    const headerObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHeaderVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (videoSectionRef.current) {
      videoObserver.observe(videoSectionRef.current)
    }

    if (headerRef.current) {
      headerObserver.observe(headerRef.current)
    }

    return () => {
      if (videoSectionRef.current) {
        videoObserver.unobserve(videoSectionRef.current)
      }
      if (headerRef.current) {
        headerObserver.unobserve(headerRef.current)
      }
    }
  }, [])

  return (
    <section className="relative overflow-hidden py-12 lg:py-24 bg-background" id="tentang">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div
          ref={videoSectionRef}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-20 items-center my-0 lg:py-20"
        >
          {/* Photo */}
          <div
            className={`relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[1696/2395] rounded-3xl overflow-hidden boty-shadow transition-all duration-700 ease-out ${isVideoVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
              }`}
          >
            <Image
              src="/images/profile/kartun-perjalanan.webp"
              alt={isEnglish ? "Illustration of Adi Putra Waruwu in a batik shirt" : "Ilustrasi Adi Putra Waruwu berkemeja batik"}
              fill
              sizes="(max-width: 1023px) 100vw, 600px"
              className="object-cover object-[50%_8%] lg:object-center"
            />
          </div>

          {/* Content */}
          <div
            ref={headerRef}
            className={`min-w-0 transition-all duration-700 ease-out ${isVideoVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            style={{ transitionDelay: '100ms' }}
          >

            <h2 className={`text-4xl leading-tight text-foreground mb-6 text-balance md:text-7xl ${playfair.className} ${headerVisible ? 'animate-blur-in opacity-0' : 'opacity-0'}`} style={headerVisible ? { animationDelay: '0.4s', animationFillMode: 'forwards' } : {}}>
              {isEnglish ? "My Journey." : "Perjalanan Saya."}
            </h2>
            <p className={`text-base lg:text-lg text-muted-foreground leading-7 mb-6 lg:mb-10 max-w-md ${spaceGrotesk.className} ${headerVisible ? 'animate-blur-in opacity-0' : 'opacity-0'}`} style={headerVisible ? { animationDelay: '0.6s', animationFillMode: 'forwards' } : {}}>
              {isEnglish
                ? "Student and web developer in Medan. It started with campus projects; today I build websites and apps for real businesses: a suit store, a salon, an event organizer and a pharmacy. Every project is written up on my blog."
                : "Mahasiswa dan web developer di Medan. Berawal dari proyek kampus, kini saya membangun website dan aplikasi untuk bisnis nyata: toko jas, salon, event, hingga apotek. Setiap proyek saya ceritakan di blog."}
            </p>

            {/* Journey timeline, newest first, built from the blog posts */}
            <ol className={`relative -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] lg:mx-0 lg:block lg:space-y-6 lg:overflow-visible lg:border-l lg:border-primary/30 lg:pb-0 lg:pl-6 lg:pr-0 ${spaceGrotesk.className}`}>
              {journey.map((item) => (
                <li key={item.slug} className="relative w-64 shrink-0 snap-start rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-4 lg:w-auto lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
                  <span aria-hidden="true" className="absolute -left-[29px] top-1.5 hidden lg:block h-2.5 w-2.5 rounded-full bg-primary shadow-[0_0_10px_rgb(var(--primary-rgb)/0.25)]" />
                  <time dateTime={item.date} className="text-xs uppercase tracking-widest text-primary">
                    {new Date(item.date).toLocaleDateString(isEnglish ? "en-US" : "id-ID", { month: "long", year: "numeric" })}
                  </time>
                  <Link href={`/blog/${item.slug}`} className="mt-1 block text-foreground/90 leading-snug hover:text-primary transition">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
