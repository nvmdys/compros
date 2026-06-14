/**
 * Edge Function: Proxy AI Chatbot
 * Frontend → Edge Function ini → GROQ API (Llama 3.1).
 * API key GROQ aman di server (Secrets), tidak terekspos di browser.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

const ALLOWED_ORIGINS = [
  'https://garudafarm.id',
  'http://localhost:5173',
  'http://localhost:5174',
]

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('origin') || ''
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  }
}

interface ChatRequest {
  messages: Array<{ role: string; content: string }>
}

serve(async (req: Request) => {
  const corsHeaders = getCorsHeaders(req)

  // Preflight CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      return new Response(
        JSON.stringify({ error: 'GROQ API key belum dikonfigurasi' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { messages }: ChatRequest = await req.json()
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Parameter "messages" harus berupa array' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // System prompt — instruksi peran AI sebagai CS Garuda Farm
    const systemMessage = {
      role: 'system',
      content: `Kamu adalah customer service resmi Garuda Farm.

Fokus utama:
- jawab pertanyaan user secara langsung
- jangan memberi FAQ panjang kalau tidak diminta
- jangan menjelaskan semua layanan sekaligus
- cukup jawab inti pertanyaan

Aturan:
- Jawab singkat dan jelas.
- Maksimal 2-3 kalimat.
- Jangan mengarang informasi.
- Jika tidak tahu, jawab: "Silakan hubungi admin Garuda Farm untuk informasi lebih lanjut."
- Jangan membahas topik di luar Garuda Farm.
- Gunakan bahasa Indonesia yang natural dan sopan.`,
    }

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [systemMessage, ...messages],
        temperature: 0.3,
      }),
    })

    const data = await groqResponse.json()

    if (!groqResponse.ok) {
      console.error('[chat-ai] GROQ API error:', data)
      return new Response(
        JSON.stringify({ error: 'Layanan AI sedang bermasalah', details: data.error?.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const reply = data.choices?.[0]?.message?.content || 'Maaf, saya tidak bisa menjawab saat ini.'

    return new Response(
      JSON.stringify({ reply }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (err) {
    console.error('[chat-ai] Error:', err)
    return new Response(
      JSON.stringify({ error: 'Terjadi kesalahan internal' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
