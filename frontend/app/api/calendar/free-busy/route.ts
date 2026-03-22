import { NextRequest, NextResponse } from "next/server"
import { google } from "googleapis"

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

// GET /api/calendar/free-busy?start=...&end=...
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const start = searchParams.get("start")
  const end = searchParams.get("end")

  if (!start || !end) {
    return NextResponse.json(
      { error: "start and end query params are required" },
      { status: 400 }
    )
  }

  try {
    const cal = getCalendarClient()
    const calendarId = process.env.GOOGLE_CALENDAR_ID ?? "primary"

    const res = await cal.freebusy.query({
      requestBody: {
        timeMin: start,
        timeMax: end,
        items: [{ id: calendarId }],
      },
    })

    const busy = res.data.calendars?.[calendarId]?.busy ?? []

    return NextResponse.json({ busy })
  } catch (err: any) {
    console.error("Free-busy error:", err)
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
      { error: "Could not fetch free/busy information" },
      { status: 500 }
    )
  }
}
