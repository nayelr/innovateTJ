"use client"

import { useState, useCallback, useRef } from "react"

type CallState = "idle" | "connecting" | "active" | "processing" | "speaking"

export interface NormaConversation {
  callState: CallState
  transcript: string
  error: string | null
  startCall: () => Promise<void>
  endCall: () => Promise<void>
}

// The hardcoded demo script — Norma lines are spoken via TTS,
// user lines just wait for voice activity then silence.
const SCRIPT: { role: "norma" | "user"; text?: string }[] = [
  { role: "norma", text: "Hi, I'm Norma. What can I help you with today?" },
  { role: "user" },
  { role: "norma", text: "Sure, what type of cuisine?" },
  { role: "user" },
  {
    role: "norma",
    text: "The nearest option is Mia's Italian Kitchen, with 4.5 stars from 3.8 thousand reviews.",
  },
  { role: "user" },
  { role: "norma", text: "Awesome, when would you like to book?" },
  { role: "user" },
  {
    role: "norma",
    text: "It seems like you're busy. You have to study for physics until 8:15 PM.",
  },
  { role: "user" },
  {
    role: "norma",
    text: "Sure, how many people would you like to reserve for?",
  },
  { role: "user" },
  {
    role: "norma",
    text: "Sounds good. Rescheduled your study session to end at 7:30 and created a reservation for Mia's Italian Kitchen at 8 PM for 2. Let me know if you need anything else.",
  },
]

export function useNormaConversation(): NormaConversation {
  const [callState, setCallState] = useState<CallState>("idle")
  const [transcript, setTranscript] = useState("")
  const [error, setError] = useState<string | null>(null)

  const stepRef = useRef(0)
  const abortRef = useRef(false)
  const micStreamRef = useRef<MediaStream | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // ---------- helpers ----------

  /** Speak a line via ElevenLabs TTS and resolve when audio finishes. */
  const speak = useCallback(async (text: string): Promise<void> => {
    if (abortRef.current) return
    setCallState("speaking")
    setTranscript(text)

    const res = await fetch("/api/el/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })

    if (!res.ok) throw new Error("TTS request failed")

    const blob = await res.blob()
    const url = URL.createObjectURL(blob)

    return new Promise<void>((resolve, reject) => {
      const audio = new Audio(url)
      audioRef.current = audio
      audio.onended = () => {
        URL.revokeObjectURL(url)
        audioRef.current = null
        resolve()
      }
      audio.onerror = () => {
        URL.revokeObjectURL(url)
        audioRef.current = null
        reject(new Error("Audio playback failed"))
      }
      audio.play().catch(reject)
    })
  }, [])

  /** Open mic and wait until the user speaks then goes silent. */
  const waitForUserSpeech = useCallback(async (): Promise<void> => {
    if (abortRef.current) return
    setCallState("active")
    setTranscript("")

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    micStreamRef.current = stream

    const ctx = new AudioContext()
    const source = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 512
    source.connect(analyser)

    const data = new Uint8Array(analyser.frequencyBinCount)

    return new Promise<void>((resolve) => {
      let speechDetected = false
      let silenceStart = 0
      const SILENCE_THRESHOLD = 20 // amplitude threshold
      const SILENCE_DURATION = 1400 // ms of silence after speech to advance

      const check = () => {
        if (abortRef.current) {
          cleanup()
          resolve()
          return
        }

        analyser.getByteFrequencyData(data)
        const avg = data.reduce((a, b) => a + b, 0) / data.length

        if (avg > SILENCE_THRESHOLD) {
          speechDetected = true
          silenceStart = 0
        } else if (speechDetected) {
          if (silenceStart === 0) {
            silenceStart = Date.now()
          } else if (Date.now() - silenceStart > SILENCE_DURATION) {
            cleanup()
            resolve()
            return
          }
        }

        requestAnimationFrame(check)
      }

      const cleanup = () => {
        source.disconnect()
        ctx.close()
        stream.getTracks().forEach((t) => t.stop())
        micStreamRef.current = null
      }

      requestAnimationFrame(check)
    })
  }, [])

  // ---------- main flow ----------

  const runScript = useCallback(async () => {
    abortRef.current = false
    stepRef.current = 0

    for (let i = 0; i < SCRIPT.length; i++) {
      if (abortRef.current) return
      stepRef.current = i
      const step = SCRIPT[i]

      if (step.role === "norma") {
        await speak(step.text!)

        // Brief "processing" pause before listening (feels more natural)
        if (i < SCRIPT.length - 1 && !abortRef.current) {
          setCallState("processing")
          await new Promise((r) => setTimeout(r, 400))
        }
      } else {
        await waitForUserSpeech()

        // Brief processing state after user speaks
        if (!abortRef.current) {
          setCallState("processing")
          await new Promise((r) => setTimeout(r, 800))
        }
      }
    }

    // Script complete — end the call
    if (!abortRef.current) {
      await new Promise((r) => setTimeout(r, 1500))
      cleanup()
      setCallState("idle")
      setTranscript("")
    }
  }, [speak, waitForUserSpeech])

  const cleanup = useCallback(() => {
    abortRef.current = true
    // Stop any playing audio
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    // Stop microphone
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop())
      micStreamRef.current = null
    }
  }, [])

  const startCall = useCallback(async () => {
    setCallState("connecting")
    setTranscript("")
    setError(null)

    try {
      // Small delay to show "connecting" state
      await new Promise((r) => setTimeout(r, 600))
      runScript()
    } catch (err: any) {
      console.error("startCall error:", err)
      setError(err.message ?? "Unable to connect")
      setCallState("idle")
    }
  }, [runScript])

  const endCall = useCallback(async () => {
    cleanup()
    setCallState("idle")
    setTranscript("")
  }, [cleanup])

  return { callState, transcript, error, startCall, endCall }
}
