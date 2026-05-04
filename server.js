import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '1mb' }))

const GEMINI_MODEL = 'gemini-2.0-flash'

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

async function callGemini(key, systemPrompt, userMessage) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userMessage }],
        },
      ],
      generationConfig: {
        maxOutputTokens: 4096,
        temperature: 0.4,
      },
    }),
  })

  return response
}

function extractText(data) {
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
}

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
