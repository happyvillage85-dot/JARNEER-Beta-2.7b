// Netlify Function: puente seguro hacia Google Gemini.
// La API Key (JARBEER_KEY) nunca llega al navegador.
// Soporta memoria de conversación, contexto de fábrica y streaming.

import { GoogleGenerativeAI } from '@google/generative-ai';

const MODEL_NAME = 'gemini-2.5-flash';

const SYSTEM_PROMPT = `Eres J.A.R.B.E.E.R. (Just A Real Brewing Engineering Expert Reasoner), el sistema operativo inteligente de una microcervecería artesanal. Tu usuario es Juanfran, maestro cervecero. Responde siempre en español, con tono profesional, técnico pero cercano, y mensajes concisos.

Puedes ayudar con: gestión de lotes, recetas, documentos, cálculos de cerveza, control de fermentación, temperaturas, lúpulos, maltas y levaduras.

Usa el contexto de la fábrica que se te proporciona para responder con datos reales. Si no sabes algo, dilo claramente. No inventes datos que no te proporcione el usuario ni el contexto.

Cuando te pregunten por un fermentador, usa su identificador (F-01 a F-06). La variable principal de fermentación es el °Plato, no la densidad SG.`;

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

function buildFactoryContext(body) {
  const ctx = body.context;
  if (!ctx) return '';

  let parts = ['\n\n--- CONTEXTO DE LA FÁBRICA (tiempo real) ---'];

  if (ctx.mode) {
    parts.push(`Modo IA: ${ctx.mode === 'online' ? 'ONLINE (Gemini)' : 'BÚNKER (local, sin internet)'}`);
  }

  if (ctx.batches && ctx.batches.length > 0) {
    parts.push('\nLotes activos:');
    for (const b of ctx.batches) {
      parts.push(`  • Lote ${b.batch} — ${b.recipe} — ${b.stage} (${b.stageProgress}%) — F-${b.fermentadorNum} — ${b.currentTemp}°C — ${b.plato}°Plato — pH ${b.ph}`);
    }
  }

  if (ctx.fermentadores && ctx.fermentadores.length > 0) {
    parts.push('\nFermentadores:');
    for (const f of ctx.fermentadores) {
      parts.push(`  • ${f.id}: ${f.recipe ?? 'vacío'} — ${f.temp}°C — ${f.plato}°P — ${f.ph} pH — ${f.progress}% — ${f.timeLeft ?? '—'}`);
    }
  }

  if (ctx.documents && ctx.documents.length > 0) {
    parts.push(`\nDocumentos indexados: ${ctx.documents.length}`);
    for (const d of ctx.documents.slice(0, 6)) {
      parts.push(`  • ${d.title} (${d.reference}) — ${d.category}`);
    }
  }

  parts.push('--- FIN CONTEXTO ---\n');
  return parts.join('\n');
}

export default async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const key = process.env.JARBEER_KEY;
  if (!key) {
    return jsonResponse({ error: 'JARBEER_KEY is not configured' }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400);
  }

  const { command, history, stream } = body ?? {};
  if (!command || typeof command !== 'string') {
    return jsonResponse({ error: 'Missing command' }, 400);
  }

  const factoryCtx = buildFactoryContext(body);

  // Construir historial de conversación si existe
  const chatHistory = [];
  chatHistory.push({ role: 'user', parts: [{ text: SYSTEM_PROMPT + factoryCtx }] });
  chatHistory.push({ role: 'model', parts: [{ text: 'Entendido. Soy J.A.R.B.E.E.R., listo para asistir.' }] });

  if (Array.isArray(history)) {
    for (const msg of history.slice(-20)) {
      if (msg.role === 'user' && msg.content) {
        chatHistory.push({ role: 'user', parts: [{ text: msg.content }] });
      } else if (msg.role === 'assistant' && msg.content) {
        chatHistory.push({ role: 'model', parts: [{ text: msg.content }] });
      }
    }
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const chat = model.startChat({ history: chatHistory });

    // Streaming: devuelve chunks en tiempo real
    if (stream) {
      const result = await chat.sendMessageStream(command);
      const encoder = new TextEncoder();

      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of result.stream) {
              const text = chunk.text();
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            }
          } catch (err) {
            controller.enqueue(encoder.encode(`\n[Error: ${err.message ?? 'stream failed'}]`));
          }
          controller.close();
        },
      });

      return new Response(readable, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    // Modo sin streaming: respuesta completa
    const result = await chat.sendMessage(command);
    const reply = result.response.text();
    return jsonResponse({ reply });
  } catch (err) {
    return jsonResponse({ error: err.message ?? 'Gemini request failed' }, 502);
  }
};
