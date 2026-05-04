import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '1mb' }))

// Ordered list of models to try — server picks the first one that works
const MODEL_CANDIDATES = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-preview-05-20',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash-latest',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
]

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

// Find the first working model for this API key
async function resolveModel(key) {
  if (resolveModel._cached) return resolveModel._cached

  for (const model of MODEL_CANDIDATES) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'hi' }] }],
          generationConfig: { maxOutputTokens: 5 },
        }),
      })
      // 400 with "not found" = wrong model; anything else = model exists (even auth errors)
      if (res.status !== 404) {
        const data = await res.json()
        const msg = data?.error?.message || ''
        if (!msg.includes('not found') && !msg.includes('not supported')) {
          console.log(`[Code-Cut] Using model: ${model}`)
          resolveModel._cached = model
          return model
        }
      }
    } catch {
      // network error, keep trying
    }
  }
  return MODEL_CANDIDATES[0] // fallback
}

async function callGemini(key, systemPrompt, userMessage) {
  const model = await resolveModel(key)
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
      generationConfig: { maxOutputTokens: 4096, temperature: 0.4 },
    }),
  })

  return response
}

function extractText(data) {
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

// List available models for this API key (useful for debugging)
app.get('/api/list-models', async (req, res) => {
  const key = requireKey(res)
  if (!key) return
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`
    )
    const data = await response.json()
    if (!response.ok) return res.status(response.status).json(data)
    const names = (data.models || [])
      .filter(m => m.supportedGenerationMethods?.includes('generateContent'))
      .map(m => m.name)
    res.json({ models: names })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Generate brand-new clip code from a plain-English description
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
