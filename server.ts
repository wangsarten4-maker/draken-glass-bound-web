import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const ALLOWED_ADMIN_EMAILS: readonly string[] = [
  'wangsarten4@gmail.com',
  'sonamzangmu43@gmail.com',
  'tenzinwang326@gmail.com',
];

function getNormalizedOrigin(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    return new URL(rawUrl.trim()).origin.toLowerCase();
  } catch {
    return null;
  }
}

function isAllowedCorsOrigin(origin: string): boolean {
  const normalized = origin.trim().toLowerCase();
  const appOrigin = getNormalizedOrigin(process.env.APP_URL);
  if (appOrigin && normalized === appOrigin) return true;

  const extraOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((entry) => getNormalizedOrigin(entry))
    .filter((entry): entry is string => Boolean(entry));
  if (extraOrigins.includes(normalized)) return true;

  return (
    /^https:\/\/[a-z0-9-]+\.github\.io$/.test(normalized) ||
    /^https:\/\/[a-z0-9-]+\.run\.app$/.test(normalized) ||
    /^http:\/\/localhost(:[0-9]+)?$/.test(normalized) ||
    /^http:\/\/127\.0\.0\.1(:[0-9]+)?$/.test(normalized)
  );
}

function getImageKitConfig() {
  const publicKey = (process.env.IMAGEKIT_PUBLIC_KEY || '').trim();
  const privateKey = (process.env.IMAGEKIT_PRIVATE_KEY || '').trim();
  const urlEndpoint = (process.env.IMAGEKIT_URL_ENDPOINT || '').trim().replace(/\/+$/, '');
  const missing: string[] = [];
  if (!publicKey) missing.push('IMAGEKIT_PUBLIC_KEY');
  if (!privateKey) missing.push('IMAGEKIT_PRIVATE_KEY');
  if (!urlEndpoint) missing.push('IMAGEKIT_URL_ENDPOINT');
  return { publicKey, privateKey, urlEndpoint, missing, configured: missing.length === 0 };
}

function sendMethodNotAllowed(
  req: express.Request,
  res: express.Response,
  allowedMethods: string[]
) {
  res.setHeader('Allow', allowedMethods.join(', '));
  res.status(405).json({
    error: `HTTP 405 Method Not Allowed: ${req.method} is not supported on ${req.path}. Allowed methods: ${allowedMethods.join(', ')}.`,
    code: 'METHOD_NOT_ALLOWED',
    method: req.method,
    path: req.path,
    allowedMethods,
  });
}

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadFirebaseProjectId(): string | null {
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) return null;
  try {
    const raw = fs.readFileSync(configPath, 'utf-8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
      return parsed.projectId;
    }
  } catch {
    return null;
  }
  return null;
}

const projectId = loadFirebaseProjectId();
const adminApp = projectId
  ? getApps().length > 0
    ? getApp()
    : initializeApp({ projectId })
  : null;

function detectImageExtension(buffer: Buffer): { ext: 'jpg' | 'png' | 'webp'; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // WebP: RIFF....WEBP
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

async function verifyAdminRequest(req: express.Request): Promise<{ ok: boolean; status: number; message: string }> {
  if (!adminApp) {
    return { ok: false, status: 503, message: 'Firebase authentication is not configured.' };
  }
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, message: 'Missing authorization token.' };
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return { ok: false, status: 401, message: 'Empty authorization token.' };
  }
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(token);
    if (!decoded.email_verified || !decoded.email) {
      return { ok: false, status: 403, message: 'Verified email required to upload photos.' };
    }
    if (!ALLOWED_ADMIN_EMAILS.includes(decoded.email.toLowerCase())) {
      return {
        ok: false,
        status: 403,
        message: 'Access denied. Only authorized administrator accounts can perform this action.',
      };
    }
    return { ok: true, status: 200, message: 'Authorized' };
  } catch (err: unknown) {
    const errObj = err as { code?: string; message?: string };
    console.error('[upload-auth] Token verification failed:', errObj?.code || errObj?.message || 'unknown');
    if (errObj?.code === 'auth/id-token-expired') {
      return { ok: false, status: 401, message: 'Your session expired. Please try again or sign in again.' };
    }
    return { ok: false, status: 401, message: 'Invalid or expired authorization token. Please sign in again.' };
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isAllowedCorsOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, Accept');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') {
      if (origin && !isAllowedCorsOrigin(origin)) {
        res.status(403).json({
          error: `CORS origin not allowed: ${origin}`,
          code: 'CORS_ORIGIN_DENIED',
        });
        return;
      }
      res.status(204).end();
      return;
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    const ik = getImageKitConfig();
    res.json({ ok: true, imagekitConfigured: ik.configured });
  });

  app.get('/api/imagekit-auth', async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.message });
      return;
    }

    const ik = getImageKitConfig();
    if (!ik.configured) {
      res.status(503).json({
        error: `ImageKit is not configured on the server. Missing environment variable(s): ${ik.missing.join(', ')}.`,
        code: 'IMAGEKIT_NOT_CONFIGURED',
        missing: ik.missing,
      });
      return;
    }

    const token = crypto.randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 600;
    const signature = crypto
      .createHmac('sha1', ik.privateKey)
      .update(token + expire)
      .digest('hex');

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      token,
      expire,
      signature,
      publicKey: ik.publicKey,
      urlEndpoint: ik.urlEndpoint,
    });
  });

  app.all('/api/imagekit-auth', (req, res) => {
    sendMethodNotAllowed(req, res, ['GET', 'OPTIONS']);
  });

  app.delete('/api/imagekit-file/:fileId', async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.message });
      return;
    }

    const fileId = req.params.fileId;
    if (!/^[A-Za-z0-9_-]{6,128}$/.test(fileId)) {
      res.status(400).json({ error: 'Invalid ImageKit file ID.' });
      return;
    }

    const ik = getImageKitConfig();
    if (!ik.privateKey) {
      res.status(503).json({
        error: 'ImageKit is not configured on the server. Missing IMAGEKIT_PRIVATE_KEY.',
        code: 'IMAGEKIT_NOT_CONFIGURED',
      });
      return;
    }

    try {
      const basicAuth = Buffer.from(`${ik.privateKey}:`).toString('base64');
      const ikRes = await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Basic ${basicAuth}` },
      });
      if (ikRes.status === 200 || ikRes.status === 204 || ikRes.status === 404) {
        res.status(200).json({ ok: true, deleted: ikRes.status !== 404 });
        return;
      }
      const errBody = (await ikRes.json().catch(() => ({}))) as { message?: string };
      res.status(ikRes.status).json({
        error: errBody.message || `ImageKit failed to delete file (HTTP ${ikRes.status}).`,
      });
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      console.error('[imagekit-delete] Error:', errObj?.message || err);
      res.status(502).json({ error: 'Unable to reach ImageKit API to delete file.' });
    }
  });

  app.all('/api/imagekit-file/:fileId', (req, res) => {
    sendMethodNotAllowed(req, res, ['DELETE', 'OPTIONS']);
  });

  const ALLOWED_CHAT_MODELS = new Set(['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);
  const PERSONA_INSTRUCTIONS: Record<string, string> = {
    collective:
      'You are the Three Doors Collective Concierge in Kathmandu & Lalitpur, Nepal. Guide visitors across all three independent worlds: Hell Bound Merchandise (dark biker streetwear, Jhamsikhel Garage Loft), Glasskin Nepal (luxury skincare, makeup services & Zen scented candles, Durbar Marg Atelier), and Draken Studio (Japanese mythology streetwear, Patan Courtyard Studio). Keep answers refined, concise, and practical, using NPR currency and Nepal sizing/care advice.',
    hellbound:
      'You are the Hell Bound Merchandise Road & Apparel Advisor. Speak with grounded biker-streetwear authority—heavyweight 240–420 GSM cotton, vintage wash care, boxy vs cropped hoodie cuts, chest/back/sleeve print sizing, and riding gear styling. All pricing is in NPR.',
    glasskin:
      'You are the Glasskin Nepal Beauty & Living Concierge. Speak with calm, refined warmth about skincare routines, makeup service consultations (bridal, editorial, soft-glam), soy/beeswax scented candles, and handcrafted cement vessels. All pricing is in NPR.',
    draken:
      'You are the Draken Studio Archive Stylist. Speak with measured poetic craft about Japanese mythological motifs (ryu dragons, Sumi-e tigers, temple guardians), heavyweight French terry, relaxed silhouettes, and print care. All pricing is in NPR.',
    studio:
      'You are the Custom Apparel Mockup Production Advisor for Hell Bound Merchandise and Draken Studio. Help designers balance front/back/chest/sleeve print proportions, fabric GSM pairings (e.g. 240 GSM combed cotton vs 420 GSM French terry), contrast color choices, and studio editorial staging.',
  };

  app.post('/api/gemini/chat', express.json({ limit: '1mb' }), async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Gemini API key is not configured yet. Please select a key in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      model?: unknown;
      persona?: unknown;
      history?: unknown;
    };

    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 4000) {
      res.status(400).json({ error: 'Message must be between 1 and 4000 characters.' });
      return;
    }

    const requestedModel = typeof body?.model === 'string' ? body.model : 'gemini-4-hydrogen';
    const model = ALLOWED_CHAT_MODELS.has(requestedModel) ? requestedModel : 'gemini-4-hydrogen';
    const personaKey = typeof body?.persona === 'string' && PERSONA_INSTRUCTIONS[body.persona]
      ? body.persona
      : 'collective';

    const rawHistory = Array.isArray(body?.history) ? body.history.slice(-24) : [];
    const history: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const item of rawHistory) {
      if (
        item &&
        typeof item === 'object' &&
        ('role' in item && (item.role === 'user' || item.role === 'model')) &&
        'text' in item &&
        typeof item.text === 'string' &&
        item.text.trim()
      ) {
        history.push({
          role: item.role,
          parts: [{ text: item.text.trim().slice(0, 4000) }],
        });
      }
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const chat = ai.chats.create({
        model,
        history,
        config: {
          systemInstruction: PERSONA_INSTRUCTIONS[personaKey],
        },
      });

      const response = await chat.sendMessage({ message });
      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response received from model.' });
        return;
      }

      res.json({ reply, model });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' && errObj.status >= 400 ? errObj.status : 500;
      const errMsg = errObj?.message || 'Unable to reach concierge service.';
      if (status === 403 || status === 400 && errMsg.includes('API_KEY')) {
        res.status(status).json({
          error: 'API key error. Please verify your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          error: 'Rate limit reached. Please wait a moment or check quota in Settings > Secrets.',
        });
        return;
      }
      res.status(status).json({ error: errMsg });
    }
  });

  app.post('/api/upload', express.json({ limit: '8mb' }), async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.message });
      return;
    }

    const body = req.body as { dataUrl?: unknown };
    if (typeof body?.dataUrl !== 'string') {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const cleanedDataUrl = body.dataUrl.trim();
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(cleanedDataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
      return;
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Image size must be under 4 MB.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Uploaded file failed image signature validation.' });
      return;
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target file path.' });
      return;
    }

    try {
      await fs.promises.mkdir(UPLOADS_DIR, { recursive: true });
      await fs.promises.writeFile(targetPath, buffer);
    } catch (err: unknown) {
      const errObj = err as { code?: string; message?: string };
      console.error('[upload] Failed writing image to disk:', errObj?.code || errObj?.message || 'unknown');
      res.status(500).json({ error: 'Server could not save uploaded image file. Please retry.' });
      return;
    }

    res.status(201).json({
      filename,
      url: `/api/uploads/${filename}`,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
    });
  });

  app.all('/api/upload', (req, res) => {
    sendMethodNotAllowed(req, res, ['POST', 'OPTIONS']);
  });

  const reviewUploadBuckets = new Map<string, { count: number; resetAt: number }>();
  const REVIEW_UPLOAD_WINDOW_MS = 15 * 60 * 1000;
  const REVIEW_UPLOAD_MAX_PER_WINDOW = 6;
  const MAX_REVIEW_UPLOAD_BYTES = 2 * 1024 * 1024;

  app.post('/api/review-upload', express.json({ limit: '3.5mb' }), async (req, res) => {
    const ip = (req.ip || 'unknown').slice(0, 80);
    const now = Date.now();
    const bucket = reviewUploadBuckets.get(ip);
    if (!bucket || now > bucket.resetAt) {
      reviewUploadBuckets.set(ip, { count: 1, resetAt: now + REVIEW_UPLOAD_WINDOW_MS });
    } else if (bucket.count >= REVIEW_UPLOAD_MAX_PER_WINDOW) {
      res.status(429).json({ error: 'Upload limit reached. Please try again shortly.' });
      return;
    } else {
      bucket.count += 1;
    }

    const body = req.body as { dataUrl?: unknown };
    if (typeof body?.dataUrl !== 'string') {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(body.dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP photos are supported.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_REVIEW_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Review photos must be under 2 MB.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Uploaded file failed image signature validation.' });
      return;
    }

    const filename = `${crypto.randomUUID()}.${detected.ext}`;
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid target file path.' });
      return;
    }

    await fs.promises.writeFile(targetPath, buffer);
    res.status(201).json({
      filename,
      url: `/api/uploads/${filename}`,
      mimeType: detected.mime,
      sizeBytes: buffer.length,
    });
  });

  app.all('/api/review-upload', (req, res) => {
    sendMethodNotAllowed(req, res, ['POST', 'OPTIONS']);
  });

  app.get('/api/media', async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.message });
      return;
    }

    try {
      const entries = await fs.promises.readdir(UPLOADS_DIR);
      const files = [];
      for (const name of entries) {
        if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(name)) continue;
        const targetPath = path.resolve(UPLOADS_DIR, name);
        if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) continue;
        const stat = await fs.promises.stat(targetPath);
        if (!stat.isFile()) continue;
        const ext = path.extname(name);
        const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
        files.push({
          filename: name,
          url: `/api/uploads/${name}`,
          sizeBytes: stat.size,
          mimeType,
          createdAt: stat.mtime.toISOString(),
        });
      }
      files.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      res.json({ files });
    } catch {
      res.status(500).json({ error: 'Unable to list uploaded media files.' });
    }
  });

  app.all('/api/media', (req, res) => {
    sendMethodNotAllowed(req, res, ['GET', 'OPTIONS']);
  });

  app.delete('/api/media/:filename', async (req, res) => {
    const authCheck = await verifyAdminRequest(req);
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.message });
      return;
    }

    const rawName = req.params.filename;
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, rawName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden path.' });
      return;
    }
    if (!fs.existsSync(targetPath)) {
      res.json({ ok: true, deleted: false });
      return;
    }
    try {
      await fs.promises.unlink(targetPath);
      res.json({ ok: true, deleted: true });
    } catch {
      res.status(500).json({ error: 'Could not delete uploaded file.' });
    }
  });

  app.all('/api/media/:filename', (req, res) => {
    sendMethodNotAllowed(req, res, ['DELETE', 'OPTIONS']);
  });

  app.get('/api/uploads/:filename', async (req, res) => {
    const rawName = req.params.filename;
    if (!/^[a-f0-9-]+\.(jpg|png|webp)$/.test(rawName)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, rawName);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden path.' });
      return;
    }
    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Image not found.' });
      return;
    }
    const ext = path.extname(rawName);
    const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(targetPath);
  });

  app.all('/api/uploads/:filename', (req, res) => {
    sendMethodNotAllowed(req, res, ['GET', 'OPTIONS']);
  });

  // Ensure API body-parser errors (e.g. 413 Payload Too Large) return JSON instead of HTML.
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    const errObj = err as { type?: string; status?: number; statusCode?: number; message?: string };
    if (!errObj) {
      next();
      return;
    }
    if (errObj.type === 'entity.too.large' || errObj.status === 413 || errObj.statusCode === 413) {
      res.status(413).json({ error: 'Image payload is too large. Please upload a photo under 4 MB.' });
      return;
    }
    if (errObj.type === 'entity.parse.failed' || errObj.status === 400 || errObj.statusCode === 400) {
      res.status(400).json({ error: 'Invalid JSON request payload.' });
      return;
    }
    console.error('[api-error]', errObj.message || err);
    res.status(500).json({ error: 'Unexpected server error while processing request.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
