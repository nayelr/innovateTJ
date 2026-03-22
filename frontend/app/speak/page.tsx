"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, Mic, X, Calendar, Plane, Coffee } from "lucide-react"
import { useNormaConversation } from "@/hooks/use-norma-conversation"

type CallState = "idle" | "connecting" | "active" | "processing" | "speaking"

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

export default function SpeakPage() {
  const { callState, transcript, error, startCall, endCall } =
    useNormaConversation()
  const [callDuration, setCallDuration] = useState(0)
  const [waveformHeights, setWaveformHeights] = useState<number[]>(
    Array(24).fill(4)
  )

  // Format duration as M:SS
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  // Call duration timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (callState === "active" || callState === "speaking") {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [callState])

  // Waveform animation
  useEffect(() => {
    let animationFrame: number
    let lastUpdate = 0
    const updateInterval = 100

    const animate = (timestamp: number) => {
      if (timestamp - lastUpdate > updateInterval) {
        if (callState === "active" || callState === "speaking") {
          setWaveformHeights(
            Array(24)
              .fill(0)
              .map(() => {
                const baseHeight =
                  callState === "speaking"
                    ? Math.random() * 32 + 16
                    : Math.random() * 24 + 8
                return baseHeight
              })
          )
        } else {
          setWaveformHeights(Array(24).fill(4))
        }
        lastUpdate = timestamp
      }
      animationFrame = requestAnimationFrame(animate)
    }

    animationFrame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationFrame)
  }, [callState])

  const handleOrbClick = () => {
    if (callState === "idle") {
      setCallDuration(0)
      startCall()
    } else if (callState === "active" || callState === "speaking") {
      endCall()
      setCallDuration(0)
    }
  }

  // Get status text based on state
  const getStatusText = () => {
    switch (callState) {
      case "idle":
        return "Norma"
      case "connecting":
        return "Connecting..."
      case "active":
        return "Listening"
      case "processing":
        return "Thinking..."
      case "speaking":
        return "Speaking"
      default:
        return "Norma"
    }
  }

  // Get subtitle based on state
  const getSubtitle = () => {
    switch (callState) {
      case "idle":
        return "Your personal concierge awaits"
      case "connecting":
        return "Establishing connection"
      case "active":
        return "Speak naturally, I'm here to help"
      case "processing":
        return "Processing your request"
      case "speaking":
        return "One moment..."
      default:
        return "Your personal concierge awaits"
    }
  }

  // Get hint text based on state
  const getHint = () => {
    switch (callState) {
      case "idle":
        return "Tap the orb to begin speaking"
      case "connecting":
        return "Please wait..."
      case "active":
        return "Tap again to end the conversation"
      case "processing":
        return "One moment..."
      case "speaking":
        return "Norma is responding..."
      default:
        return "Tap the orb to begin speaking"
    }
  }

  return (
    <main className="min-h-screen bg-[var(--bg)] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-[var(--brand-accent)] opacity-[0.04] blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] bg-[var(--accent-light)] opacity-[0.06] blur-[120px] rounded-full pointer-events-none" />

      {/* Subtle Grid Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(61, 58, 54, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(61, 58, 54, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 p-6 flex items-center justify-between">
        {/* Back Link */}
        <Link
          href="/"
          className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={1.5} />
          <span className="text-sm font-medium">Back</span>
        </Link>

        {/* Duration Badge (when active) */}
        {(callState === "active" ||
          callState === "speaking" ||
          callState === "processing") && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--accent-glow)] border border-[var(--brand-accent)]/20">
            <div className="w-2 h-2 rounded-full bg-[var(--brand-accent)] animate-pulse" />
            <span className="text-sm font-medium text-[var(--text)]">
              {formatDuration(callDuration)}
            </span>
          </div>
        )}
      </header>

      {/* Error Message */}
      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-6 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Main Content */}
      <div className="min-h-screen flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-lg text-center">
          {/* Status Text */}
          <div className="animate-fade-up mb-12">
            <h1 className="font-editorial text-[clamp(2.5rem,6vw,4rem)] leading-[1.1] mb-3 text-[var(--text)]">
              {getStatusText()}
            </h1>
            <p className="text-[var(--text-muted)] text-lg">{getSubtitle()}</p>

            {/* Live Transcript */}
            {transcript &&
              (callState === "processing" || callState === "speaking") && (
                <p className="mt-4 text-[var(--text-muted)] text-sm italic">
                  &ldquo;{transcript}&rdquo;
                </p>
              )}
          </div>

          {/* Voice Orb */}
          <div className="relative flex items-center justify-center mb-12">
            {/* Outer Rings */}
            <div className="absolute w-64 h-64 rounded-full border border-[var(--brand-accent)]/10" />
            <div className="absolute w-80 h-80 rounded-full border border-[var(--brand-accent)]/5" />

            {/* Animated Pulse Rings (when active) */}
            {(callState === "active" || callState === "speaking") && (
              <>
                <div className="absolute w-64 h-64 rounded-full border-2 border-[var(--brand-accent)] animate-ping-slow" />
                <div className="absolute w-64 h-64 rounded-full border border-[var(--brand-accent)] animate-ping-slower" />
              </>
            )}

            {/* Main Orb Button */}
            <button
              onClick={handleOrbClick}
              disabled={callState === "connecting" || callState === "processing"}
              className={`
                relative w-48 h-48 rounded-full flex items-center justify-center
                transition-all duration-500 ease-out
                ${
                  callState === "active"
                    ? "bg-gradient-to-br from-[#c45c5c] to-[#a04040]"
                    : "bg-gradient-to-br from-[var(--brand-accent)] to-[var(--accent-dark)]"
                }
                ${callState === "connecting" ? "animate-pulse cursor-wait" : ""}
                ${
                  callState === "speaking"
                    ? "shadow-[0_8px_32px_var(--accent-glow)]"
                    : "shadow-[0_4px_16px_var(--accent-glow)]"
                }
                hover:scale-105 active:scale-95
                disabled:hover:scale-100 disabled:cursor-wait
              `}
              aria-label={
                callState === "active" ? "Stop listening" : "Start listening"
              }
            >
              {/* Icon by State */}
              {callState === "idle" && (
                <Mic className="w-16 h-16 text-[#faf8f5]" strokeWidth={1.5} />
              )}

              {callState === "connecting" && (
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-3 h-3 bg-[#faf8f5] rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              )}

              {callState === "speaking" && (
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="w-2 bg-[#faf8f5] rounded-full"
                      style={{
                        height: `${16 + Math.sin(Date.now() / 200 + i) * 12}px`,
                        transition: "height 0.1s ease",
                      }}
                    />
                  ))}
                </div>
              )}

              {callState === "active" && (
                <X className="w-14 h-14 text-[#faf8f5]" strokeWidth={1.5} />
              )}

              {callState === "processing" && (
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-3 h-3 bg-[#faf8f5] rounded-full animate-pulse"
                      style={{ animationDelay: `${i * 200}ms` }}
                    />
                  ))}
                </div>
              )}
            </button>
          </div>

          {/* Waveform Visualization */}
          <div className="flex items-center justify-center gap-[3px] h-12 mb-8">
            {waveformHeights.map((height, index) => (
              <div
                key={index}
                className={`w-1 rounded-full transition-all duration-100 ${
                  callState === "speaking"
                    ? "bg-[var(--brand-accent)]"
                    : callState === "active"
                      ? "bg-[var(--brand-accent)]/60"
                      : "bg-[var(--text-muted)]/20"
                }`}
                style={{ height: `${height}px` }}
              />
            ))}
          </div>

          {/* Action Hint */}
          <p className="text-sm text-[var(--text-muted)]">{getHint()}</p>
        </div>
      </div>

      {/* Feature Cards (Bottom) */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[var(--text-muted)]/10">
          <Calendar className="w-4 h-4 text-[var(--text-muted)]" />
          <span className="text-sm text-[var(--text-muted)]">Calendar</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[var(--text-muted)]/10">
          <Plane className="w-4 h-4 text-[var(--text-muted)]" />
          <span className="text-sm text-[var(--text-muted)]">Travel</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-[var(--text-muted)]/10">
          <Coffee className="w-4 h-4 text-[var(--text-muted)]" />
          <span className="text-sm text-[var(--text-muted)]">Dining</span>
        </div>
      </div>
    </main>
  )
}
