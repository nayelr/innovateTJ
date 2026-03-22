"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Mic, Calendar, Coffee, Plane, Star, Send } from "lucide-react"

// Flower/Brand Icon Component
function FlowerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 0C20 11.046 11.046 20 0 20C11.046 20 20 28.954 20 40C20 28.954 28.954 20 40 20C28.954 20 20 11.046 20 0Z" />
    </svg>
  )
}

// Calendar with checkmark icon
function CalendarCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <path d="M9 16l2 2 4-4" />
    </svg>
  )
}

export default function HomePage() {
  // Scroll reveal effect
  useEffect(() => {
    const revealElements = document.querySelectorAll(".reveal")
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible")
          }
        })
      },
      { threshold: 0.1 }
    )

    revealElements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  return (
    <main className="bg-layered paper-texture min-h-screen">
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 py-20 relative">
        {/* Brand Mark */}
        <div className="animate-fade-up">
          <FlowerIcon className="w-10 h-10 text-[var(--brand-accent)] animate-breathe" />
        </div>

        {/* Product Name */}
        <h2 className="mt-8 text-sm tracking-[0.3em] uppercase text-[var(--text-muted)] animate-fade-up delay-100">
          Norma
        </h2>

        {/* Main Headline */}
        <h1 className="mt-6 font-editorial text-[clamp(2.5rem,8vw,5rem)] leading-[1.1] text-center max-w-4xl animate-fade-up delay-200">
          <span className="text-[var(--text)]">One assistant.</span>
          <br />
          <span className="text-[var(--brand-accent)]">Every errand.</span>
        </h1>

        {/* Supporting Line */}
        <p className="mt-8 text-lg md:text-xl leading-relaxed text-[var(--text-muted)] text-center max-w-xl animate-fade-up delay-300">
          A voice-first concierge that understands your event and prepares bookings in seconds.
        </p>

        {/* CTA Button */}
        <Link
          href="/speak"
          className="btn-primary text-lg px-10 py-5 mt-12 animate-fade-up delay-400"
        >
          <Mic className="w-5 h-5" />
          Speak to Norma
        </Link>

        {/* Scroll Indicator */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-transparent via-[var(--text-muted)] to-transparent opacity-30 animate-fade-up delay-700" />
      </section>

      {/* Services Section */}
      <section className="py-32 px-6 relative">
        {/* Background Effect */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[var(--brand-accent)] opacity-[0.03] blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto relative">
          {/* Section Header */}
          <div className="text-center mb-20 reveal">
            <h2 className="font-editorial text-[clamp(2rem,5vw,3.5rem)] leading-[1.15] mb-6 text-[var(--text)]">
              Your AI Concierge, for Everything
            </h2>
            <p className="text-lg md:text-xl leading-relaxed text-[var(--text-muted)] max-w-xl mx-auto">
              From daily tasks to luxury planning — one assistant for your entire life.
            </p>
          </div>

          {/* Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 reveal">
            {/* Card A: Calendar & Tasks (Large) */}
            <div className="service-card-lg md:row-span-2">
              <div className="service-icon-lg mb-6">
                <CalendarCheckIcon className="w-7 h-7" />
              </div>
              <h3 className="font-editorial text-[1.75rem] font-medium tracking-[-0.02em] text-[var(--text)] mb-3">
                Calendar & Tasks
              </h3>
              <p className="text-base leading-[1.7] text-[var(--text-muted)] mb-6">
                Schedule meetings, block focus time, set reminders, and coordinate your calendar — all through natural conversation.
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                <span className="prompt-badge-lg">Schedule a meeting with Alex at 3</span>
                <span className="prompt-badge-lg">Block two hours for deep work</span>
                <span className="prompt-badge-lg">Remind me to email the investor</span>
              </div>
            </div>

            {/* Card B: Dining & Social (Medium) */}
            <div className="service-card-md">
              <div className="service-icon-md mb-4">
                <Coffee className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="font-editorial text-[1.125rem] font-medium tracking-[-0.01em] text-[var(--text)] mb-2">
                Dining & Social
              </h3>
              <p className="text-sm leading-[1.5] text-[var(--text-muted)] mb-4">
                Restaurants, coffee meetups, events, and nightlife.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="prompt-badge-md">Book an Italian restaurant for 7pm</span>
                <span className="prompt-badge-md">Find a rooftop bar nearby</span>
              </div>
            </div>

            {/* Card C: Travel & Transit (Medium) */}
            <div className="service-card-md">
              <div className="service-icon-md mb-4">
                <Plane className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <h3 className="font-editorial text-[1.125rem] font-medium tracking-[-0.01em] text-[var(--text)] mb-2">
                Travel & Transit
              </h3>
              <p className="text-sm leading-[1.5] text-[var(--text-muted)] mb-4">
                Flights, hotels, rides, and full trip itineraries.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="prompt-badge-md">Book a flight to NYC next Friday</span>
                <span className="prompt-badge-md">Get me an Uber to the airport</span>
              </div>
            </div>

            {/* Card D: Lifestyle & Appointments (Wide) */}
            <div className="service-card-wide md:col-span-2">
              <div className="flex items-start gap-4">
                <div className="service-icon-md shrink-0">
                  <Star className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div className="flex-1">
                  <h3 className="font-editorial text-[1.125rem] font-medium tracking-[-0.01em] text-[var(--text)] mb-3">
                    Lifestyle & Appointments
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="service-tag">Real Estate Tours</span>
                    <span className="service-tag">Art & Museums</span>
                    <span className="service-tag">Healthcare</span>
                    <span className="service-tag">Fitness</span>
                    <span className="service-tag">Personal Services</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section CTA */}
          <div className="mt-16 text-center reveal">
            <Link
              href="/speak"
              className="btn-primary text-lg px-10 py-5 inline-flex items-center gap-3"
            >
              <Mic className="w-5 h-5" />
              Try the Concierge
            </Link>
          </div>
        </div>
      </section>

      {/* What It Does Section */}
      <section className="py-32 px-6">
        <div className="max-w-2xl mx-auto space-y-16">
          {/* Feature 1 */}
          <div className="reveal">
            <h2 className="font-editorial text-4xl md:text-5xl mb-6 text-[var(--text)] text-balance">
              Understands your event
            </h2>
            <p className="text-lg text-[var(--text-muted)] leading-relaxed">
              Norma reads schedules, venue maps, speaker bios, and sponsor details. She knows when the keynote starts, where to find the quiet room, and which mentor specializes in infrastructure.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="reveal">
            <h2 className="font-editorial text-4xl md:text-5xl mb-6 text-[var(--text)] text-balance">
              Grounds answers in real documents
            </h2>
            <p className="text-lg text-[var(--text-muted)] leading-relaxed">
              Every response cites its source. No hallucinations. When she tells you submissions close at 2pm, that came directly from the official schedule you uploaded.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="reveal">
            <h2 className="font-editorial text-4xl md:text-5xl mb-6 text-[var(--text)] text-balance">
              Prepares bookings
            </h2>
            <p className="text-lg text-[var(--text-muted)] leading-relaxed">
              Ask for a mentor session and she will draft the booking — time, location, participants, notes. Review it, confirm with one tap, and receive a calendar invite instantly.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="reveal">
            <h2 className="font-editorial text-4xl md:text-5xl mb-6 text-[var(--text)] text-balance">
              Speaks back to you
            </h2>
            <p className="text-lg text-[var(--text-muted)] leading-relaxed">
              Enable voice mode and Norma responds aloud. Perfect for when your hands are busy building, or when you just want the information without reading.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
