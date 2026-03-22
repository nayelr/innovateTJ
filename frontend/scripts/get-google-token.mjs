#!/usr/bin/env node
/**
 * One-time script to obtain a Google OAuth refresh token for Calendar API access.
 *
 * Usage:
 *   1. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment (or .env.local).
 *   2. Run: node scripts/get-google-token.mjs
 *   3. Open the printed URL in your browser, approve access.
 *   4. Copy the code from the redirect URL and paste it when prompted.
 *   5. Copy the printed refresh token into GOOGLE_REFRESH_TOKEN in .env.local.
 */

import { createServer } from "http"
import { parse } from "url"
import { readFileSync, existsSync } from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Load .env.local if present
const envPath = path.join(__dirname, "../.env.local")
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, "utf-8").split("\n")
  for (const line of lines) {
    const [key, ...rest] = line.split("=")
    if (key && rest.length) {
      process.env[key.trim()] = rest.join("=").trim()
    }
  }
}

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET
const REDIRECT_URI = "http://localhost:3001/oauth2callback"
const SCOPES = ["https://www.googleapis.com/auth/calendar"]

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Error: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set in .env.local"
  )
  process.exit(1)
}

const authUrl =
  `https://accounts.google.com/o/oauth2/v2/auth?` +
  new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
  }).toString()

console.log("\n1. Open this URL in your browser:\n")
console.log(authUrl)
console.log("\n2. Approve access, then wait...\n")

// Start a temporary local server to capture the OAuth callback
const server = createServer(async (req, res) => {
  const { pathname, query } = parse(req.url ?? "", true)
  if (pathname !== "/oauth2callback") {
    res.writeHead(404)
    res.end()
    return
  }

  const code = query.code
  if (!code || typeof code !== "string") {
    res.writeHead(400)
    res.end("Missing code")
    return
  }

  res.writeHead(200, { "Content-Type": "text/html" })
  res.end("<h1>Success! You can close this tab.</h1>")

  server.close()

  // Exchange code for tokens
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      redirect_uri: REDIRECT_URI,
      grant_type: "authorization_code",
    }).toString(),
  })

  if (!tokenRes.ok) {
    const err = await tokenRes.text()
    console.error("Token exchange failed:", err)
    process.exit(1)
  }

  const tokens = await tokenRes.json()

  console.log("\n✓ Success! Add this to your .env.local:\n")
  console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`)
  console.log()

  process.exit(0)
})

server.listen(3001, () => {
  console.log("Waiting for OAuth callback on http://localhost:3001 ...\n")
})
