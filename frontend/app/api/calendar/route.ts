import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"
import { z } from "zod"

function getCalendarClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Google Calendar credentials not configured")
  }

  const auth = new google.auth.OAuth2(clientId, clientSecret)
  auth.setCredentials({ refresh_token: refreshToken })
  return google.calendar({ version: "v3", auth })
}

const calendarId = () => process.env.GOOGLE_CALENDAR_ID ?? "primary"

// GET /api/calendar?action=list&maxResults=10&timeMin=...
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const action = searchParams.get("action") ?? "list"

  try {
    const cal = getCalendarClient()

    if (action === "list") {
      const maxResults = parseInt(searchParams.get("maxResults") ?? "10", 10)
      const timeMin =
        searchParams.get("timeMin") ?? new Date().toISOString()
      const timeMax = searchParams.get("timeMax") ?? undefined

      const res = await cal.events.list({
        calendarId: calendarId(),
        timeMin,
        timeMax,
        maxResults,
        singleEvents: true,
        orderBy: "startTime",
      })

      const events = (res.data.items ?? []).map((e) => ({
        id: e.id,
        summary: e.summary ?? "(No title)",
        start: e.start?.dateTime ?? e.start?.date,
        end: e.end?.dateTime ?? e.end?.date,
        description: e.description,
        location: e.location,
      }))

      return NextResponse.json({ events })
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 })
  } catch (err: any) {
    console.error("Calendar GET error:", err)
    if (err.message?.includes("credentials not configured")) {
      return NextResponse.json({ error: err.message }, { status: 500 })
    }
    if (err.code === 429) {
      return NextResponse.json(
        { error: "Calendar is temporarily unavailable" },
        { status: 429 }
      )
    }
    return NextResponse.json(
      { error: "Could not access calendar" },
      { status: 500 }
    )
  }
}

const CreateEventSchema = z.object({
  action: z.literal("create"),
  summary: z.string().min(1),
  start: z.string(), // ISO 8601
  end: z.string(), // ISO 8601
  description: z.string().optional(),
  location: z.string().optional(),
})

// POST /api/calendar  { action: "create", summary, start, end, ... }
export async function POST(req: NextRequest) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const parsed = CreateEventSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { summary, start, end, description, location } = parsed.data

  try {
    const cal = getCalendarClient()

    const event = await cal.events.insert({
      calendarId: calendarId(),
      requestBody: {
        summary,
        description,
        location,
        start: { dateTime: start },
        end: { dateTime: end },
      },
    })

    return NextResponse.json({
      id: event.data.id,
      summary: event.data.summary,
      start: event.data.start?.dateTime ?? event.data.start?.date,
      end: event.data.end?.dateTime ?? event.data.end?.date,
      htmlLink: event.data.htmlLink,
    })
  } catch (err: any) {
    console.error("Calendar POST error:", err)
    if (err.message?.includes("credentials not configured")) {
      return NextResponse.json({ error: err.message }, { status: 500 })
    }
    if (err.code === 429) {
      return NextResponse.json(
        { error: "Calendar is temporarily unavailable" },
        { status: 429 }
      )
    }
    return NextResponse.json(
      { error: "Could not create calendar event" },
      { status: 500 }
    )
  }
}
