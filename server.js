import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '4mb' }))

const GEMINI_MODEL = 'gemini-2.5-flash'

function requireKey(res) {
  const key = process.env.GEMINI_API_KEY
  if (!key || key === 'your_gemini_api_key_here') {
    res.status(400).json({
      error: 'Add your GEMINI_API_KEY to the .env file. Get one free at aistudio.google.com',
    })
    return null
  }
  return key
}

const BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

async function callGemini(key, systemPrompt, userMessage, extraConfig = {}) {
  const response = await fetch(`${BASE_URL}?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { maxOutputTokens: 4096, temperature: 0.4, ...extraConfig },
    }),
  })
  return response
}

function extractText(data) {
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

function parseJSON(text) {
  try { return JSON.parse(text) } catch {}
  const m = text.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (m) { try { return JSON.parse(m[1].trim()) } catch {} }
  const s = text.indexOf('{')
  const e = text.lastIndexOf('}')
  if (s !== -1 && e > s) { try { return JSON.parse(text.slice(s, e + 1)) } catch {} }
  return null
}

// Generate brand-new code for the first file in a clip
app.post('/api/generate', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { name, description, language } = req.body

  try {
    const response = await callGemini(
      key,
      `You write clean, self-contained ${language} code components.
Return ONLY the code — no explanation, no markdown, no backtick code fences.
Write production-quality, readable code a developer would actually use.`,
      `Create a ${language} component called "${name}" that does the following:
${description}

Return only the raw code.`
    )

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' })
    }

    const code = extractText(data)
    if (!code) return res.status(500).json({ error: 'Gemini returned an empty response.' })

    res.json({ code })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Generate ALL files for a single clip feature
app.post('/api/generate-files', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { name, description, language } = req.body
  if (!description?.trim()) return res.status(400).json({ error: 'Description is required.' })

  const systemPrompt = `You are a senior software engineer. Given a feature description, generate every file that feature needs.
Return ONLY a JSON object — no explanation, no markdown fences, nothing else.
Shape: { "files": [ { "path": "src/...", "language": "jsx", "code": "..." } ] }`

  const userMessage = `Feature name: "${name}"
Description: ${description}
Primary language hint: ${language || 'jsx'}

Generate all files this feature needs: components, hooks, utilities, types, styles — whatever is appropriate.
Each file must have complete, working code (no placeholders like "// TODO").
Use realistic file paths like a real project would have (e.g. src/components/Login.jsx, src/hooks/useAuth.js).`

  try {
    const response = await callGemini(key, systemPrompt, userMessage, {
      maxOutputTokens: 8192,
      temperature: 0.35,
      responseMimeType: 'application/json',
    })

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' })
    }

    const raw = extractText(data)
    const parsed = parseJSON(raw)
    if (!parsed?.files?.length) {
      return res.status(500).json({ error: 'AI did not return a valid file list. Try again.' })
    }

    res.json({ files: parsed.files })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Decompose an entire project description into tracks + clips with code
app.post('/api/decompose', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { projectName, description, tracks } = req.body
  if (!description?.trim()) return res.status(400).json({ error: 'Project description is required.' })

  const trackNames = tracks.map(t => t.name).join(', ')
  const colors = ['#7b5ea7', '#4f86c6', '#3faa6e', '#d97c3a', '#c44f6b', '#4fb5c6', '#c6a53e']

  const systemPrompt = `You are a software architect. Break a project description into feature clips for Code-Cut — a code organization tool where each clip represents one complete feature.
Return ONLY a JSON object — no explanation, no markdown fences, nothing else.
Shape: { "clips": [ { "name": "Feature Name", "description": "one sentence", "trackName": "Frontend", "color": "#4f86c6", "files": [ { "path": "src/...", "language": "jsx", "code": "..." } ] } ] }`

  const userMessage = `Project: "${projectName}"
Available tracks: ${trackNames}
Description: ${description}

Break this into 4–8 feature clips. Rules:
- Each clip = one complete, independently testable feature
- Assign each to the most appropriate track — must be exactly one of: ${trackNames}
- Each clip needs 1–3 files with complete, working code (no placeholders)
- Use realistic paths (e.g. src/components/LoginForm.jsx, api/routes/auth.js)
- Colors to use (rotate through them): ${colors.join(', ')}
- Keep clip names short and noun-based (e.g. "User Auth", "Product Catalog", "Checkout Flow")`

  try {
    const response = await callGemini(key, systemPrompt, userMessage, {
      maxOutputTokens: 16384,
      temperature: 0.4,
      responseMimeType: 'application/json',
    })

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' })
    }

    const raw = extractText(data)
    const parsed = parseJSON(raw)
    if (!parsed?.clips?.length) {
      return res.status(500).json({ error: 'AI did not return a valid clip list. Try again.' })
    }

    // Validate track names — fall back to first track if AI hallucinated a track name
    const validTrackNames = new Set(tracks.map(t => t.name))
    const fallback = tracks[0]?.name || ''
    parsed.clips = parsed.clips.map(c => ({
      ...c,
      trackName: validTrackNames.has(c.trackName) ? c.trackName : fallback,
    }))

    res.json({ clips: parsed.clips })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Modify an existing clip's code based on a specific instruction
app.post('/api/claude', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { clipName, clipDescription, clipCode, clipLanguage, instruction } = req.body

  try {
    const response = await callGemini(
      key,
      `You are a precise code editor. Modify the given code section based on the user's instruction.
Return ONLY the modified code — no explanation, no markdown, no backtick code fences, no preamble.
Preserve the original code style, indentation, and language conventions exactly.`,
      `Clip name: ${clipName}
What it does: ${clipDescription}
Language: ${clipLanguage}

Current code:
${clipCode}

Instruction: ${instruction}

Return only the modified raw code.`
    )

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' })
    }

    const code = extractText(data)
    if (!code) return res.status(500).json({ error: 'Gemini returned an empty response.' })

    res.json({ code })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`[Code-Cut] API server → http://localhost:${PORT}`))
