import 'dotenv/config'
import express from 'express'

const app = express()
const port = Number(process.env.PORT || 8787)

app.use(express.json({ limit: '1mb' }))

app.use((_req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  if (_req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

app.get('/api/health', (_req, res) => {
  const provider = process.env.AI_PROVIDER || (process.env.OPENAI_API_KEY ? 'openai-compatible' : process.env.OLLAMA_API_URL ? 'ollama' : 'not-configured')
  res.json({ ok: true, aiConfigured: provider !== 'not-configured', provider })
})

app.post('/api/interpret', async (req, res) => {
  try {
    const { text, language = 'English', source = '', publicationDate = '' } = req.body || {}

    if (typeof text !== 'string' || text.trim().length < 20) {
      return res.status(400).json({ error: 'Provide at least 20 characters of warning text.' })
    }
    if (text.length > 20000) {
      return res.status(413).json({ error: 'Warning text is too long.' })
    }

    const apiKey = process.env.OPENAI_API_KEY
    const ollamaUrl = process.env.OLLAMA_API_URL
    const provider = process.env.AI_PROVIDER || (apiKey ? 'openai-compatible' : ollamaUrl ? 'ollama' : 'not-configured')

    let raw

    const systemPrompt = `You are an emergency-information transformation assistant. Work only from the submitted warning text and supplied source metadata. Never invent, predict, or add official information. Do not convert an unverified source into an official warning. If a detail is absent, use "Not specified in the original warning." Preserve all numbers, dates, times, warning levels, locations, and emergency instructions exactly unless translated. Translate readable explanations into the requested language. Geographical names and numbers must not change. Return only valid JSON with this schema:
{
  "hazard": "string",
  "authority": "string",
  "publicationDate": "string",
  "affectedAreas": "string",
  "warningLevel": "string",
  "validUntil": "string",
  "whatThisMeans": "string",
  "instructions": [{"title":"string","detail":"string"}],
  "importantTerms": [{"term":"string","explanation":"string"}],
  "originalLanguage": "string",
  "translationLanguage": "string"
}`

    if (provider === 'ollama') {
      const ollamaApiUrl = (ollamaUrl || 'http://127.0.0.1:11434').replace(/\/$/, '')
      const model = process.env.OLLAMA_MODEL || 'llama3.2'
      const response = await fetch(`${ollamaApiUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          stream: false,
          format: 'json',
          options: { temperature: 0, num_predict: 1200 },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify({
              requestedLanguage: String(language).slice(0, 40),
              suppliedSource: String(source).slice(0, 300),
              suppliedPublicationDate: String(publicationDate).slice(0, 40),
              originalWarning: text
            }) }
          ]
        })
      })

      if (!response.ok) {
        if (response.status === 404) return res.status(502).json({ error: 'The local Ollama model was not found. Configure OLLAMA_MODEL and ensure it is installed.' })
        return res.status(502).json({ error: 'The local AI service could not complete this interpretation.' })
      }

      const providerResult = await response.json()
      raw = providerResult.message?.content
    } else if (provider === 'openai-compatible') {
      if (!apiKey) return res.status(503).json({ error: 'The AI API key is not configured on the server.' })

      const apiUrl = process.env.OPENAI_API_URL || 'https://api.openai.com/v1/chat/completions'
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini'
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: JSON.stringify({
              requestedLanguage: String(language).slice(0, 40),
              suppliedSource: String(source).slice(0, 300),
              suppliedPublicationDate: String(publicationDate).slice(0, 40),
              originalWarning: text
            }) }
          ]
        })
      })

      if (!response.ok) {
        if (response.status === 429) return res.status(429).json({ error: 'The AI service is busy. Please try again shortly.' })
        return res.status(502).json({ error: 'The AI service could not complete this interpretation.' })
      }

      const providerResult = await response.json()
      raw = providerResult.choices?.[0]?.message?.content
    } else {
      return res.status(503).json({ error: 'AI interpretation is not configured on the server. Configure an API key or local Ollama.' })
    }

    if (!raw) return res.status(502).json({ error: 'The AI service returned an incomplete response.' })

    let interpreted
    try {
      const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
      interpreted = JSON.parse(cleaned)
    } catch {
      const jsonMatch = String(raw).match(/\{[\s\S]*\}/)
      if (!jsonMatch) return res.status(502).json({ error: 'The AI service returned an invalid response.' })
      try { interpreted = JSON.parse(jsonMatch[0]) }
      catch { return res.status(502).json({ error: 'The AI service returned an invalid response.' }) }
    }

    if (!interpreted || typeof interpreted !== 'object' || Array.isArray(interpreted)) {
      return res.status(502).json({ error: 'The AI service returned an incomplete interpretation.' })
    }

    const missing = 'Not specified in the original warning.'
    const safeString = (value, fallback = missing) => typeof value === 'string' && value.trim() ? value.trim().slice(0, 2000) : fallback

    const result = {
      hazard: safeString(interpreted.hazard),
      authority: safeString(interpreted.authority, source || missing),
      publicationDate: safeString(interpreted.publicationDate, publicationDate || missing),
      affectedAreas: safeString(interpreted.affectedAreas),
      warningLevel: safeString(interpreted.warningLevel),
      validUntil: safeString(interpreted.validUntil),
      whatThisMeans: safeString(interpreted.whatThisMeans),
      instructions: Array.isArray(interpreted.instructions)
        ? interpreted.instructions.filter((item) => item && typeof item.title === 'string' && typeof item.detail === 'string').slice(0, 12).map((item) => ({ title: item.title.slice(0, 150), detail: item.detail.slice(0, 800) }))
        : [],
      importantTerms: Array.isArray(interpreted.importantTerms)
        ? interpreted.importantTerms.filter((item) => item && typeof item.term === 'string' && typeof item.explanation === 'string').slice(0, 12).map((item) => ({ term: item.term.slice(0, 100), explanation: item.explanation.slice(0, 500) }))
        : [],
      originalLanguage: safeString(interpreted.originalLanguage),
      translationLanguage: safeString(interpreted.translationLanguage, String(language))
    }

    return res.json({ interpretation: result })
  } catch (error) {
    console.error('Interpretation endpoint failed:', error)
    return res.status(500).json({ error: 'The interpretation request could not be completed.' })
  }
})

app.listen(port, '0.0.0.0', () => {
  console.log(`ALERTA API listening on http://0.0.0.0:${port}`)
})
