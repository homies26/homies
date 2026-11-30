const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const MEDIA_DIR = path.join(ROOT_DIR, 'storage', 'media');
const UPLOADS_DIR = path.join(MEDIA_DIR, 'uploads');
const GENERATED_DIR = path.join(MEDIA_DIR, 'generated');
const PORTFOLIO_FILE = path.join(DATA_DIR, 'portfolio.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const AUTH_FILE = path.join(DATA_DIR, 'auth.json');

for (const dir of [DATA_DIR, MEDIA_DIR, UPLOADS_DIR, GENERATED_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const PORT = Number(process.env.PORT) || 3001;
const SESSION_COOKIE_NAME = 'studio_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const ALLOWED_EXTENSIONS = new Set([
  '.mp4',
  '.mov',
  '.webm',
  '.m4v',
  '.gif',
  '.webp',
  '.png',
  '.jpg',
  '.jpeg',
]);

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.webm', '.m4v']);

function atomicWriteJson(filePath, data) {
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readAuthConfig() {
  if (!fs.existsSync(AUTH_FILE)) {
    const initial = {
      sessionSecret: crypto.randomBytes(32).toString('hex'),
      passcodeSalt: null,
      passcodeHash: null,
      updatedAt: null,
    };
    atomicWriteJson(AUTH_FILE, initial);
    return initial;
  }
  return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
}

function hashPasscode(passcode, saltHex) {
  return crypto.scryptSync(String(passcode), saltHex, 64).toString('hex');
}

function verifyPasscode(passcode, saltHex, expectedHashHex) {
  if (!saltHex || !expectedHashHex) return false;
  const candidate = Buffer.from(hashPasscode(passcode, saltHex), 'hex');
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function createSessionToken(secret) {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function parseCookies(cookieHeader) {
  const result = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function isSessionValid(req) {
  const auth = readAuthConfig();
  if (!auth.passcodeHash) return false;
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token || !token.includes('.')) return false;

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', auth.sessionSecret)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req, res, next) {
  if (!isSessionValid(req)) {
    res.status(401).json({ error: 'Authentication required. Sign in at /studio.' });
    return;
  }
  next();
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.HTTPS === 'true',
    maxAge: SESSION_TTL_MS,
    path: '/',
  });
}

function readPortfolio() {
  if (!fs.existsSync(PORTFOLIO_FILE)) {
    throw new Error('Portfolio data file is missing. Run seed or initialize data/portfolio.json.');
  }
  return JSON.parse(fs.readFileSync(PORTFOLIO_FILE, 'utf8'));
}

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function resolveMediaPathFromUrl(mediaUrl) {
  if (!mediaUrl || typeof mediaUrl !== 'string' || !mediaUrl.startsWith('/media/')) {
    return null;
  }
  const rel = mediaUrl.slice('/media/'.length);
  const resolved = path.resolve(MEDIA_DIR, rel);
  if (!resolved.startsWith(MEDIA_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function collectReferencedMediaUrls(data) {
  const urls = new Set();
  if (data.profile?.portraitUrl) urls.add(data.profile.portraitUrl);
  if (data.heroMedia?.mediaUrl) urls.add(data.heroMedia.mediaUrl);
  if (data.heroMedia?.sourceVideoUrl) urls.add(data.heroMedia.sourceVideoUrl);
  if (data.heroMedia?.posterUrl) urls.add(data.heroMedia.posterUrl);
  for (const project of data.projects || []) {
    if (project.videoUrl) urls.add(project.videoUrl);
    if (project.previewGifUrl) urls.add(project.previewGifUrl);
    if (project.thumbnailUrl) urls.add(project.thumbnailUrl);
  }
  return urls;
}

function cleanupOrphanedMedia(urlsToCheck, currentData) {
  const stillReferenced = collectReferencedMediaUrls(currentData);
  for (const url of urlsToCheck) {
    if (!url || stillReferenced.has(url)) continue;
    if (url.startsWith('/media/samples/')) continue;
    const diskPath = resolveMediaPathFromUrl(url);
    if (diskPath && fs.existsSync(diskPath)) {
      try {
        fs.unlinkSync(diskPath);
      } catch (err) {
        console.warn(`Could not remove unused media ${diskPath}:`, err.message);
      }
    }
  }
}

async function probeMedia(filePath) {
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height:format=duration',
      '-of',
      'json',
      filePath,
    ]);
    const parsed = JSON.parse(stdout);
    const stream = parsed.streams?.[0] || {};
    const width = Number(stream.width) || 1920;
    const height = Number(stream.height) || 1080;
    const durationSeconds = Number(parsed.format?.duration) || 0;
    return {
      width,
      height,
      aspectRatio: height > width ? '9:16' : '16:9',
      durationSeconds,
      durationFormatted: formatDuration(durationSeconds),
    };
  } catch (err) {
    console.warn('ffprobe warning:', err.message);
    return {
      width: 1920,
      height: 1080,
      aspectRatio: '16:9',
      durationSeconds: 0,
      durationFormatted: '0:00',
    };
  }
}

async function extractThumbnail(videoPath, timestampSec, outFilename) {
  const outPath = path.join(GENERATED_DIR, outFilename);
  const safeTs = Math.max(0, Number(timestampSec) || 0);
  await execFileAsync('ffmpeg', [
    '-y',
    '-ss',
    String(safeTs),
    '-i',
    videoPath,
    '-frames:v',
    '1',
    '-vf',
    'scale=1280:-2:flags=lanczos',
    '-q:v',
    '3',
    '-update',
    '1',
    outPath,
  ]);
  return `/media/generated/${outFilename}`;
}

async function generateOptimizedGif(videoPath, startSec, durationSec, widthPx, outFilename) {
  const outPath = path.join(GENERATED_DIR, outFilename);
  const safeStart = Math.max(0, Number(startSec) || 0);
  const safeDuration = Math.min(10, Math.max(1, Number(durationSec) || 4));
  const safeWidth = Math.min(1200, Math.max(360, Number(widthPx) || 960));

  const filterGraph = `fps=16,scale=${safeWidth}:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=192:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3`;

  await execFileAsync('ffmpeg', [
    '-y',
    '-ss',
    String(safeStart),
    '-t',
    String(safeDuration),
    '-i',
    videoPath,
    '-vf',
    filterGraph,
    '-loop',
    '0',
    outPath,
  ]);
  return `/media/generated/${outFilename}`;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(new Error(`Unsupported file extension: ${ext}`));
      return;
    }
    cb(null, true);
  },
});

const app = express();
app.use(express.json({ limit: '4mb' }));

app.use(
  '/media',
  express.static(MEDIA_DIR, {
    acceptRanges: true,
    maxAge: '1h',
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'portfolio-media-server' });
});

// Authentication endpoints
app.get('/api/auth/status', (req, res) => {
  const auth = readAuthConfig();
  res.json({
    configured: Boolean(auth.passcodeHash),
    authenticated: isSessionValid(req),
  });
});

app.post('/api/auth/setup', (req, res) => {
  const auth = readAuthConfig();
  if (auth.passcodeHash) {
    res.status(409).json({ error: 'Admin passcode is already configured. Please log in.' });
    return;
  }
  const passcode = String(req.body?.passcode || '');
  if (passcode.length < 6) {
    res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const nextAuth = {
    sessionSecret: auth.sessionSecret || crypto.randomBytes(32).toString('hex'),
    passcodeSalt: salt,
    passcodeHash: hashPasscode(passcode, salt),
    updatedAt: new Date().toISOString(),
  };
  atomicWriteJson(AUTH_FILE, nextAuth);

  const token = createSessionToken(nextAuth.sessionSecret);
  setSessionCookie(res, token);
  res.status(201).json({ configured: true, authenticated: true });
});

app.post('/api/auth/login', async (req, res) => {
  const auth = readAuthConfig();
  if (!auth.passcodeHash) {
    res.status(400).json({ error: 'Passcode is not configured yet.' });
    return;
  }
  const passcode = String(req.body?.passcode || '');
  if (!verifyPasscode(passcode, auth.passcodeSalt, auth.passcodeHash)) {
    await new Promise((r) => setTimeout(r, 350));
    res.status(401).json({ error: 'Incorrect passcode.' });
    return;
  }
  const token = createSessionToken(auth.sessionSecret);
  setSessionCookie(res, token);
  res.json({ configured: true, authenticated: true });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

// Public portfolio read endpoint (no private inquiries or credentials)
app.get('/api/portfolio', (_req, res) => {
  try {
    res.json(readPortfolio());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public inquiry submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;
    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and project brief are required.' });
      return;
    }

    const existing = fs.existsSync(INQUIRIES_FILE)
      ? JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8'))
      : [];

    const entry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : '',
      service: service ? String(service).trim() : 'Video Editing',
      message: String(message).trim(),
      createdAt: new Date().toISOString(),
    };

    existing.unshift(entry);
    atomicWriteJson(INQUIRIES_FILE, existing);

    // Forward to Formspree for instant real email delivery to homiesvfx@gmail.com
    fetch('https://formspree.io/f/xnpdyoby', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: entry.name,
        email: entry.email,
        phone: entry.phone,
        service: entry.service,
        message: entry.message,
      }),
    }).catch((err) => console.error('Formspree forward error:', err));

    res.status(201).json({ ok: true, id: entry.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin-protected endpoints below
app.get('/api/inquiries', requireAdmin, (_req, res) => {
  try {
    const existing = fs.existsSync(INQUIRIES_FILE)
      ? JSON.parse(fs.readFileSync(INQUIRIES_FILE, 'utf8'))
      : [];
    res.json({ inquiries: existing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/portfolio/profile', requireAdmin, (req, res) => {
  try {
    const data = readPortfolio();
    const prevPortrait = data.profile?.portraitUrl;
    data.profile = {
      ...data.profile,
      ...req.body,
    };
    atomicWriteJson(PORTFOLIO_FILE, data);
    if (prevPortrait && prevPortrait !== data.profile.portraitUrl) {
      cleanupOrphanedMedia([prevPortrait], data);
    }
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/upload', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file received' });
      return;
    }

    const ext = path.extname(req.file.filename).toLowerCase();
    const url = `/media/uploads/${req.file.filename}`;
    let kind = 'image';
    if (ext === '.gif') {
      kind = 'gif';
    } else if (VIDEO_EXTENSIONS.has(ext)) {
      kind = 'video';
    }

    const probe = await probeMedia(req.file.path);
    let autoThumbnailUrl;

    if (kind === 'video') {
      const captureAt = probe.durationSeconds > 2 ? Math.min(1.5, probe.durationSeconds * 0.25) : 0.2;
      const thumbName = `thumb-${path.basename(req.file.filename, ext)}.jpg`;
      try {
        autoThumbnailUrl = await extractThumbnail(req.file.path, captureAt, thumbName);
      } catch (thumbErr) {
        console.warn('Auto thumbnail extraction failed:', thumbErr.message);
      }
    }

    res.json({
      url,
      kind,
      width: probe.width,
      height: probe.height,
      aspectRatio: probe.aspectRatio,
      durationSeconds: probe.durationSeconds,
      durationFormatted: probe.durationFormatted,
      autoThumbnailUrl,
      originalName: req.file.originalname,
      sizeBytes: req.file.size,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/hero/media', requireAdmin, async (req, res) => {
  try {
    const data = readPortfolio();
    const prevUrls = [
      data.heroMedia?.mediaUrl,
      data.heroMedia?.sourceVideoUrl,
      data.heroMedia?.posterUrl,
    ];

    const {
      mode,
      mediaUrl,
      sourceVideoUrl,
      posterUrl,
      aspectRatio,
      caption,
      clipStartSec,
      clipDurationSec,
      convertToGif,
      isSample,
    } = req.body;

    let finalMode = mode || data.heroMedia.mode;
    let finalMediaUrl = mediaUrl || data.heroMedia.mediaUrl;
    const finalSourceVideoUrl = sourceVideoUrl ?? data.heroMedia.sourceVideoUrl;
    let finalPosterUrl = posterUrl ?? data.heroMedia.posterUrl;
    const startSec = Number.isFinite(Number(clipStartSec)) ? Number(clipStartSec) : 0;
    const durationSec = Number.isFinite(Number(clipDurationSec)) ? Number(clipDurationSec) : 4;

    if (convertToGif && finalSourceVideoUrl) {
      const sourcePath = resolveMediaPathFromUrl(finalSourceVideoUrl);
      if (!sourcePath || !fs.existsSync(sourcePath)) {
        res.status(400).json({ error: 'Source video file not found on disk for GIF conversion.' });
        return;
      }
      const gifName = `hero-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.gif`;
      finalMediaUrl = await generateOptimizedGif(sourcePath, startSec, durationSec, 960, gifName);
      finalMode = 'gif';
      if (!finalPosterUrl) {
        const thumbName = `hero-poster-${Date.now()}.jpg`;
        finalPosterUrl = await extractThumbnail(sourcePath, startSec, thumbName);
      }
    }

    data.heroMedia = {
      mode: finalMode,
      mediaUrl: finalMediaUrl,
      sourceVideoUrl: finalSourceVideoUrl,
      posterUrl: finalPosterUrl,
      aspectRatio: aspectRatio || data.heroMedia.aspectRatio || '16:9',
      caption: typeof caption === 'string' ? caption : data.heroMedia.caption,
      clipStartSec: startSec,
      clipDurationSec: durationSec,
      isSample: Boolean(isSample),
    };

    atomicWriteJson(PORTFOLIO_FILE, data);
    cleanupOrphanedMedia(prevUrls, data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', requireAdmin, async (req, res) => {
  try {
    const data = readPortfolio();
    const {
      title,
      category,
      description,
      aspectRatio,
      duration,
      videoUrl,
      previewGifUrl,
      thumbnailUrl,
      generateHoverGif,
    } = req.body;

    if (!title || !videoUrl) {
      res.status(400).json({ error: 'Project title and video file are required.' });
      return;
    }

    let resolvedPreviewGif = previewGifUrl || '';
    if (generateHoverGif && !resolvedPreviewGif) {
      const videoPath = resolveMediaPathFromUrl(videoUrl);
      if (videoPath && fs.existsSync(videoPath)) {
        const gifName = `hover-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.gif`;
        const widthPx = aspectRatio === '9:16' ? 420 : 640;
        resolvedPreviewGif = await generateOptimizedGif(videoPath, 0, 3, widthPx, gifName);
      }
    }

    const newProject = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      title: title.trim(),
      category: category || 'Gaming',
      description: (description || '').trim(),
      aspectRatio: aspectRatio === '9:16' ? '9:16' : '16:9',
      duration: duration || '0:30',
      videoUrl,
      previewGifUrl: resolvedPreviewGif || undefined,
      thumbnailUrl: thumbnailUrl || '',
      isSample: false,
      createdAt: new Date().toISOString(),
    };

    data.projects.unshift(newProject);
    atomicWriteJson(PORTFOLIO_FILE, data);
    res.status(201).json({ project: newProject, portfolio: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/reorder', requireAdmin, (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      res.status(400).json({ error: 'orderedIds must be an array' });
      return;
    }

    const data = readPortfolio();
    const byId = new Map(data.projects.map((p) => [p.id, p]));
    const reordered = [];
    for (const id of orderedIds) {
      const item = byId.get(id);
      if (item) {
        reordered.push(item);
        byId.delete(id);
      }
    }
    for (const remaining of byId.values()) {
      reordered.push(remaining);
    }

    data.projects = reordered;
    atomicWriteJson(PORTFOLIO_FILE, data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:id', requireAdmin, async (req, res) => {
  try {
    const data = readPortfolio();
    const idx = data.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }

    const existing = data.projects[idx];
    const prevUrls = [existing.videoUrl, existing.previewGifUrl, existing.thumbnailUrl];
    const updates = req.body;

    let resolvedPreviewGif =
      updates.previewGifUrl !== undefined ? updates.previewGifUrl : existing.previewGifUrl;

    if (updates.generateHoverGif && (updates.videoUrl || existing.videoUrl)) {
      const videoPath = resolveMediaPathFromUrl(updates.videoUrl || existing.videoUrl);
      if (videoPath && fs.existsSync(videoPath)) {
        const gifName = `hover-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.gif`;
        const ratio = updates.aspectRatio || existing.aspectRatio;
        resolvedPreviewGif = await generateOptimizedGif(
          videoPath,
          Number(updates.gifStartSec) || 0,
          3,
          ratio === '9:16' ? 420 : 640,
          gifName
        );
      }
    }

    const updated = {
      ...existing,
      title: updates.title !== undefined ? String(updates.title).trim() : existing.title,
      category: updates.category ?? existing.category,
      description:
        updates.description !== undefined ? String(updates.description).trim() : existing.description,
      aspectRatio: updates.aspectRatio ?? existing.aspectRatio,
      duration: updates.duration ?? existing.duration,
      videoUrl: updates.videoUrl ?? existing.videoUrl,
      thumbnailUrl: updates.thumbnailUrl ?? existing.thumbnailUrl,
      previewGifUrl: resolvedPreviewGif || undefined,
      isSample: updates.isSample !== undefined ? Boolean(updates.isSample) : false,
    };

    data.projects[idx] = updated;
    atomicWriteJson(PORTFOLIO_FILE, data);
    cleanupOrphanedMedia(prevUrls, data);
    res.json({ project: updated, portfolio: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects/:id/capture-thumb', requireAdmin, async (req, res) => {
  try {
    const data = readPortfolio();
    const idx = data.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const project = data.projects[idx];
    const prevThumb = project.thumbnailUrl;
    const videoPath = resolveMediaPathFromUrl(project.videoUrl);
    if (!videoPath || !fs.existsSync(videoPath)) {
      res.status(400).json({ error: 'Project video file missing on disk' });
      return;
    }

    const timestampSec = Number(req.body.timestampSec) || 0.5;
    const thumbName = `thumb-${project.id}-${Date.now()}.jpg`;
    const newThumbUrl = await extractThumbnail(videoPath, timestampSec, thumbName);

    data.projects[idx] = { ...project, thumbnailUrl: newThumbUrl, isSample: false };
    atomicWriteJson(PORTFOLIO_FILE, data);
    cleanupOrphanedMedia([prevThumb], data);
    res.json({ project: data.projects[idx], portfolio: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  try {
    const data = readPortfolio();
    const existing = data.projects.find((p) => p.id === req.params.id);
    if (!existing) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const prevUrls = [existing.videoUrl, existing.previewGifUrl, existing.thumbnailUrl];
    data.projects = data.projects.filter((p) => p.id !== req.params.id);
    atomicWriteJson(PORTFOLIO_FILE, data);
    cleanupOrphanedMedia(prevUrls, data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built production frontend when running directly
const DIST_DIR = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/media/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(400).json({ error: err.message || 'Request error' });
});

app.listen(PORT, () => {
  console.log(`Portfolio media server running on http://localhost:${PORT}`);
});
