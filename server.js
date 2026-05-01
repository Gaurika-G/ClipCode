import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '1mb' }))

function requireKey(res) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || key === 'your_api_key_here') {
    res.status(400).json({ error: 'Add your ANTHROPIC_API_KEY to the .env file to use AI features.' })
    return null
  }
  return key
}

async function callClaude(key, system, userMessage) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system,
      messages: [{ role: 'user', content: userMessage }],
    }),
  })
  return response
}

// Generate brand-new clip code from a description
app.post('/api/generate', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { name, description, language } = req.body

  try {
    const response = await callClaude(
      key,
      `You write clean, self-contained ${language} code components.
Return ONLY the code — no explanation, no markdown, no backticks.
Write production-quality, readable code that a developer would actually use.`,
      `Create a ${language} component called "${name}" that does the following:
${description}

Return only the code.`
    )

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Anthropic API error' })
    }
    res.json({ code: data.content[0].text })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Modify an existing clip's code based on an instruction
app.post('/api/claude', async (req, res) => {
  const key = requireKey(res)
  if (!key) return

  const { clipName, clipDescription, clipCode, clipLanguage, instruction } = req.body

  try {
    const response = await callClaude(
      key,
      `You are a precise code editor. Modify the given code section based on the user's instruction.
Return ONLY the modified code — no explanation, no markdown, no backticks, no preamble.
Preserve the original code style, indentation, and language conventions.`,
      `Clip: ${clipName}
What it does: ${clipDescription}
Language: ${clipLanguage}

Current code:
${clipCode}

Instruction: ${instruction}`
    )

    const data = await response.json()
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Anthropic API error' })
    }
    res.json({ code: data.content[0].text })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`[Code-Cut] API server → http://localhost:${PORT}`))
