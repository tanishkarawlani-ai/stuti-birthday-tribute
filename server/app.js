import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { put, del, list } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ROOT_DIR = path.resolve(__dirname, '..');
export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
export const DIST_DIR = path.join(ROOT_DIR, 'dist');
const CMS_FILE = path.join(DATA_DIR, 'cms.json');
const CMS_BLOB_KEY = 'stuti-cms/cms.json';

const isBlobMode = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

export const DEFAULT_CMS = {
  preHome: {
    greeting: 'Happy Birthday,',
    name: 'Stuti',
    paragraph1:
      'You are one of the kindest & caring person\nhave come across, who would go out of the way\nto help each person.',
    paragraph2:
      'For some you are morning therapist,\nfor some you are hope & for some u are live example\nto look up on how to fight against any obstacles,\nmay u keep shining rising & winning in every area of your life.',
    paragraph3: 'Truly grateful to the universe to come across u.',
    buttonText: 'Open It'
  },
  heroCarouselCaption:
    'For 21 years, Stuti has kept her faith through life’s highs and lows—\nand kept believing in the dreams that make her heart come alive.',
  dreamsSection: {
    heading: 'The life she dreams of',
    items: [
      {
        title: 'South Mumbai',
        description: 'A home in one of the city’s finest buildings.'
      },
      {
        title: 'Bandra Sea Link',
        description: 'A journey that connects her to new horizons.'
      },
      {
        title: 'New York City',
        description: 'A home in the city that never sleeps.'
      },
      {
        title: 'Las Vegas',
        description: 'A place with a spirit all its own.'
      }
    ]
  },
  seasonsSection: {
    heading: 'Through every season',
    quote: '“Winter always\nturns to spring.”',
    author: '— Daisaku Ikeda',
    reflection:
      'For her, these words are a reminder that hard seasons can change, and that hope is worth holding on to. When the journey feels difficult, she keeps going—meeting each challenge with faith and the courage to begin again.'
  },
  closingSection: {
    tribute:
      'Today, we celebrate your faith, your resilience, and the way you continue to believe in a brighter future. May the year ahead bring you joy, strength, and beautiful moments with the people you love.',
    keepsakePill:
      'Keep believing, keep moving forward, and keep making room in your heart for every dream you hold.'
  },
  photos: [
    {
      id: 'default-1',
      url: '/assets/dream-sealink.jpg',
      caption: 'Bandra Sea Link',
      focalPoint: 'center center',
      isDefault: true
    },
    {
      id: 'default-2',
      url: '/assets/dream-nyc.jpg',
      caption: 'New York City',
      focalPoint: 'center center',
      isDefault: true
    },
    {
      id: 'default-3',
      url: '/assets/dream-vegas.jpg',
      caption: 'Las Vegas',
      focalPoint: 'center center',
      isDefault: true
    },
    {
      id: 'default-4',
      url: '/assets/dream-southmumbai.jpg',
      caption: 'South Mumbai',
      focalPoint: 'center center',
      isDefault: true
    }
  ]
};

function mergeWithDefaults(parsed) {
  return {
    ...DEFAULT_CMS,
    ...parsed,
    preHome: { ...DEFAULT_CMS.preHome, ...(parsed?.preHome || {}) },
    dreamsSection: { ...DEFAULT_CMS.dreamsSection, ...(parsed?.dreamsSection || {}) },
    seasonsSection: { ...DEFAULT_CMS.seasonsSection, ...(parsed?.seasonsSection || {}) },
    closingSection: { ...DEFAULT_CMS.closingSection, ...(parsed?.closingSection || {}) },
    photos: Array.isArray(parsed?.photos) ? parsed.photos : DEFAULT_CMS.photos
  };
}

async function readCms() {
  if (isBlobMode()) {
    try {
      const { blobs } = await list({ prefix: CMS_BLOB_KEY, limit: 5 });
      const exact = blobs.find((b) => b.pathname === CMS_BLOB_KEY) || blobs[0];
      if (!exact) {
        const initial = structuredClone(DEFAULT_CMS);
        await writeCms(initial);
        return initial;
      }
      const res = await fetch(`${exact.url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return structuredClone(DEFAULT_CMS);
      return mergeWithDefaults(await res.json());
    } catch (err) {
      console.error('Blob readCms fallback:', err);
      return structuredClone(DEFAULT_CMS);
    }
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(CMS_FILE)) {
    fs.writeFileSync(CMS_FILE, JSON.stringify(DEFAULT_CMS, null, 2), 'utf-8');
    return structuredClone(DEFAULT_CMS);
  }
  try {
    const raw = fs.readFileSync(CMS_FILE, 'utf-8');
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_CMS);
  }
}

async function writeCms(data) {
  if (isBlobMode()) {
    await put(CMS_BLOB_KEY, JSON.stringify(data, null, 2), {
      access: 'public',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json',
      cacheControlMaxAge: 0
    });
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(CMS_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

const app = express();
app.use(express.json({ limit: '5mb' }));

if (!isBlobMode() && fs.existsSync(UPLOADS_DIR)) {
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', etag: true }));
} else if (!isBlobMode()) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '7d', etag: true }));
}

app.get('/api/cms', async (_req, res) => {
  try {
    const data = await readCms();
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ...data,
      storageMode: isBlobMode() ? 'blob' : 'local'
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load CMS data.' });
  }
});

app.put('/api/cms/content', async (req, res) => {
  try {
    const current = await readCms();
    const { preHome, heroCarouselCaption, dreamsSection, seasonsSection, closingSection } =
      req.body || {};

    const updated = {
      ...current,
      preHome: preHome ? { ...current.preHome, ...preHome } : current.preHome,
      heroCarouselCaption:
        typeof heroCarouselCaption === 'string'
          ? heroCarouselCaption
          : current.heroCarouselCaption,
      dreamsSection: dreamsSection
        ? { ...current.dreamsSection, ...dreamsSection }
        : current.dreamsSection,
      seasonsSection: seasonsSection
        ? { ...current.seasonsSection, ...seasonsSection }
        : current.seasonsSection,
      closingSection: closingSection
        ? { ...current.closingSection, ...closingSection }
        : current.closingSection
    };

    await writeCms(updated);
    res.json({
      ...updated,
      storageMode: isBlobMode() ? 'blob' : 'local'
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update CMS content.' });
  }
});

// Client direct upload token endpoint for high-resolution photos on Vercel Blob
app.post('/api/blob-upload', async (req, res) => {
  if (!isBlobMode()) {
    return res.status(400).json({ error: 'Blob storage is not configured locally.' });
  }
  try {
    const jsonResponse = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/gif',
          'image/avif',
          'image/heic',
          'image/heif'
        ],
        addRandomSuffix: true,
        maximumSizeInBytes: 50 * 1024 * 1024
      }),
      onUploadCompleted: async () => {}
    });
    res.json(jsonResponse);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Blob token error.' });
  }
});

// Register photos already uploaded directly to Vercel Blob
app.post('/api/photos/register', async (req, res) => {
  try {
    const { items = [], replaceDefaults = false, focalPoint = 'center 20%' } = req.body || {};
    if (!Array.isArray(items) || !items.length) {
      return res.status(400).json({ error: 'No photos provided.' });
    }
    const current = await readCms();
    const existingPhotos = replaceDefaults
      ? current.photos.filter((p) => !p.isDefault)
      : current.photos;

    const added = items.map((item) => ({
      id: crypto.randomUUID(),
      url: item.url,
      originalName: item.originalName || '',
      sizeBytes: item.sizeBytes || 0,
      caption: item.caption || '',
      focalPoint: item.focalPoint || focalPoint,
      isDefault: false,
      createdAt: new Date().toISOString()
    }));

    const updated = {
      ...current,
      photos: [...existingPhotos, ...added]
    };
    await writeCms(updated);
    res.status(201).json({ added, photos: updated.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to register photos.' });
  }
});

// Local multipart upload endpoint (used when running locally without Vercel Blob)
app.post('/api/photos', upload.array('photos', 30), async (req, res) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: 'No image files uploaded.' });
    }

    const current = await readCms();
    const replaceDefaults = req.body?.replaceDefaults === 'true';
    const existingPhotos = replaceDefaults
      ? current.photos.filter((p) => !p.isDefault)
      : current.photos;

    const captionInput = req.body?.caption || '';
    const focalPoint = req.body?.focalPoint || 'center 20%';

    const added = files.map((file) => ({
      id: crypto.randomUUID(),
      url: `/uploads/${file.filename}`,
      originalName: file.originalname,
      sizeBytes: file.size,
      caption: captionInput,
      focalPoint,
      isDefault: false,
      createdAt: new Date().toISOString()
    }));

    const updated = {
      ...current,
      photos: [...existingPhotos, ...added]
    };

    await writeCms(updated);
    res.status(201).json({ added, photos: updated.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to upload photos.' });
  }
});

app.put('/api/photos/reorder', async (req, res) => {
  try {
    const { orderedIds } = req.body || {};
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds array is required.' });
    }
    const current = await readCms();
    const byId = new Map(current.photos.map((p) => [p.id, p]));
    const reordered = orderedIds.map((id) => byId.get(id)).filter(Boolean);
    const remaining = current.photos.filter((p) => !orderedIds.includes(p.id));
    const updated = { ...current, photos: [...reordered, ...remaining] };
    await writeCms(updated);
    res.json({ photos: updated.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to reorder photos.' });
  }
});

app.patch('/api/photos/:id', async (req, res) => {
  try {
    const current = await readCms();
    const idx = current.photos.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Photo not found.' });
    }
    const { caption, focalPoint } = req.body || {};
    current.photos[idx] = {
      ...current.photos[idx],
      ...(typeof caption === 'string' ? { caption } : {}),
      ...(typeof focalPoint === 'string' ? { focalPoint } : {})
    };
    await writeCms(current);
    res.json({ photo: current.photos[idx], photos: current.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update photo.' });
  }
});

app.delete('/api/photos/:id', async (req, res) => {
  try {
    const current = await readCms();
    const target = current.photos.find((p) => p.id === req.params.id);
    if (!target) {
      return res.status(404).json({ error: 'Photo not found.' });
    }

    if (target.url && target.url.startsWith('/uploads/') && !isBlobMode()) {
      const filePath = path.join(UPLOADS_DIR, path.basename(target.url));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } else if (
      isBlobMode() &&
      target.url &&
      target.url.includes('blob.vercel-storage.com')
    ) {
      await del(target.url).catch(() => {});
    }

    const updated = {
      ...current,
      photos: current.photos.filter((p) => p.id !== req.params.id)
    };
    await writeCms(updated);
    res.json({ photos: updated.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to delete photo.' });
  }
});

app.post('/api/photos/restore-defaults', async (_req, res) => {
  try {
    const current = await readCms();
    const nonDefaults = current.photos.filter((p) => !p.isDefault);
    const updated = {
      ...current,
      photos: [...nonDefaults, ...DEFAULT_CMS.photos]
    };
    await writeCms(updated);
    res.json({ photos: updated.photos });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to restore defaults.' });
  }
});

export default app;
