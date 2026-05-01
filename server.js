import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json({ limit: '1mb' }))

app.post('/api/claude', async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key || key === 'your_api_key_here') {
    return res.status(400).json({
      error: 'Add your ANTHROPIC_API_KEY to the .env file to use AI features.',
    })
  }

  const { clipName, clipDescription, clipCode, clipLanguage, instruction } = req.body

  try {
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
        system: `You are a precise code editor assistant. Modify code sections based on user instructions.
Return ONLY the modified code — no explanation, no markdown code blocks, no backticks, no preamble.
Preserve the original code style, indentation, and language conventions.`,
        messages: [
          {
            role: 'user',
            content: `Clip: ${clipName}
Purpose: ${clipDescription}
Language: ${clipLanguage}

Current code:
${clipCode}

Instruction: ${instruction}`,
          },
        ],
      }),
    })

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
