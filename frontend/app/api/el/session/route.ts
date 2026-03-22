import { NextResponse } from "next/server"

export async function POST() {
  const apiKey = process.env.ELEVENLABS_API_KEY
  const agentId = process.env.ELEVENLABS_AGENT_ID

  if (!apiKey || !agentId) {
    return NextResponse.json(
      { error: "ElevenLabs credentials not configured" },
      { status: 500 }
    )
  }

  try {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${agentId}`,
      {
        method: "GET",
        headers: {
          "xi-api-key": apiKey,
        },
      }
    )

    if (!res.ok) {
      const text = await res.text()
      console.error("ElevenLabs session error:", res.status, text)
      return NextResponse.json(
        { error: "Failed to create ElevenLabs session" },
        { status: 502 }
      )
    }

    const data = await res.json()

    return NextResponse.json({ conversationToken: data.token })
  } catch (err) {
    console.error("ElevenLabs session fetch failed:", err)
    return NextResponse.json(
      { error: "Connection failed, please try again" },
      { status: 502 }
    )
  }
}
