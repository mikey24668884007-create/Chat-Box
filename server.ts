import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // API Chat route with streaming
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages, model, temperature, systemPrompt, apiKey } = req.body;
      const effectiveApiKey = apiKey || process.env.GEMINI_API_KEY;

      if (!effectiveApiKey) {
        return res.status(401).json({ 
          error: 'Missing API key. Please configure GEMINI_API_KEY in .env or provide it in Settings.' 
        });
      }

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Invalid messages payload.' });
      }

      const ai = new GoogleGenAI({ apiKey: effectiveApiKey });
      const selectedModel = model || 'gemini-3.5-flash-lite';
      const effectiveTemp = typeof temperature === 'number' ? temperature : 0.7;

      const effectiveSystemPrompt = systemPrompt || 
        "You are Chat Box, a friendly, concise, and reliable AI assistant. You help with everyday questions, writing, planning, learning, and light technical tasks. You give clear, accurate answers in plain language. When a question is ambiguous, ask one short clarifying question. When you are unsure, say so and explain what you would need to know. You never claim to be human. You avoid unnecessary filler and keep answers focused. Format responses with Markdown when it improves readability, and use code blocks for code.";

      // Format contents for @google/genai SDK
      // Each message should map to contents: { role: 'user' | 'model', parts: [...] }
      const contents = messages.map((m: any) => {
        const role = m.role === 'assistant' ? 'model' : 'user';
        const parts: any[] = [];
        
        if (m.content) {
          parts.push({ text: m.content });
        }

        if (m.attachments && Array.isArray(m.attachments)) {
          for (const att of m.attachments) {
            if (att.type === 'image' && att.data) {
              // att.data expected as data URI e.g. data:image/jpeg;base64,...
              const matches = att.data.match(/^data:(.+);base64,(.+)$/);
              if (matches && matches.length === 3) {
                parts.push({
                  inlineData: {
                    mimeType: matches[1],
                    data: matches[2]
                  }
                });
              }
            }
          }
        }

        return { role, parts };
      });

      // Set headers for Server-Sent Events / Chunked transfer
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const responseStream = await ai.models.generateContentStream({
        model: selectedModel,
        contents: contents,
        config: {
          systemInstruction: effectiveSystemPrompt,
          temperature: effectiveTemp,
        }
      });

      for await (const chunk of responseStream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();

    } catch (error: any) {
      console.error('API /api/chat error:', error);
      let status = 500;
      let errorMessage = error.message || 'Internal server error';

      if (errorMessage.includes('API_KEY_INVALID') || errorMessage.includes('API key not valid') || errorMessage.includes('401')) {
        status = 401;
        errorMessage = 'Chat Box couldn’t authenticate. Check your API key in Settings.';
      } else if (errorMessage.includes('429') || errorMessage.includes('ResourceExhausted')) {
        status = 429;
        errorMessage = 'Too many requests — please try again in a moment.';
      } else if (errorMessage.includes('503') || errorMessage.includes('Overloaded')) {
        status = 503;
        errorMessage = 'Chat Box is busy. Retrying…';
      }

      if (!res.headersSent) {
        res.status(status).json({ error: errorMessage });
      } else {
        res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
        res.end();
      }
    }
  });

  const staticOptions = {
    setHeaders: (res: any, filePath: string) => {
      if (filePath.endsWith('.webmanifest')) {
        res.setHeader('Content-Type', 'application/manifest+json');
      }
    }
  };

  // Vite middleware in development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = __dirname;
    app.use(express.static(distPath, staticOptions));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chat Box server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
