import express from 'express';
import multer from 'multer';
import { copyFile, mkdir, open, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { buildProcessedData } from './processor.js';
import { searchAnalogs } from './analogs.js';
import { createHerdStore, defaultHerdDir } from './herd.js';
import { createGalleryStore } from './gallery.js';
import { defaultIsleDir, isleSummary, loadIsle } from './isle.js';
import { aquaticSummary, defaultAquaticDir, loadAquatic } from './aquatic.js';
import { DISCORD_LIMIT, RASTER, defaultStagingDir, loadStaging, stagingSummary } from './staging.js';
import { defaultRealismDir, loadRealism, loadRealismBaseImage, loadRealismMap } from './realism.js';

const extensions = new Set(['png', 'jpg', 'jpeg', 'webp']);
const upload = multer({
  storage: multer.diskStorage({ destination: tmpdir(), filename: (_req, _file, done) => done(null, `dynasty-bot-${randomUUID()}`) }),
  limits: { fileSize: 100 * 1024 * 1024, fieldSize: 1024 * 1024 },
});

export function slugify(name) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function imageExtension(file) {
  const handle = await open(file.path, 'r');
  const bytes = Buffer.alloc(12);
  try { await handle.read(bytes, 0, 12, 0); } finally { await handle.close(); }
  const png = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const jpg = bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  const originalExt = file.originalname.split('.').pop()?.toLowerCase();
  if (!extensions.has(originalExt) || !(png || jpg || webp)) return null;
  if ((originalExt === 'png' && png) || (['jpg', 'jpeg'].includes(originalExt) && jpg) || (originalExt === 'webp' && webp)) return originalExt;
  return null;
}

function safeImagePath(file) {
  return typeof file === 'string' && /^images\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/.test(file);
}

function parseImages(value) {
  try {
    const parsed = JSON.parse(value || '[]');
    if (!Array.isArray(parsed) || parsed.some(item => !item || typeof item !== 'object' || Array.isArray(item))) throw new Error();
    return parsed;
  } catch { throw httpError(400, 'Invalid image metadata.'); }
}

async function manifestAt(directory) {
  return JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'));
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Multer hands over file names as Latin-1; names with umlauts are really UTF-8.
function uploadName(name) {
  const decoded = Buffer.from(String(name || ''), 'latin1').toString('utf8');
  return decoded.includes('�') ? String(name || '') : decoded;
}

export function createApp({
  dataDir = fileURLToPath(new URL('../../data/raw/', import.meta.url)),
  processedDir = fileURLToPath(new URL('../../data/processed/', import.meta.url)),
  herdDir = defaultHerdDir,
  isleDir = defaultIsleDir,
  aquaticDir = defaultAquaticDir,
  stagingDir = defaultStagingDir,
  realismDir = defaultRealismDir,
  galleryDir = join(dirname(resolve(herdDir)), 'gallery'),
} = {}) {
  const app = express();
  const rawDir = resolve(dataDir);
  const derivedDir = resolve(processedDir);
  const gallery = createGalleryStore({ galleryDir, processedDir: derivedDir });
  const herd = createHerdStore({ herdDir, processedDir: derivedDir, gallery });

  app.get('/api/catalog', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'index.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/catalog/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid profile ID.');
      res.json(JSON.parse(await readFile(join(derivedDir, 'profiles', `${id}.json`), 'utf8')));
    } catch (error) { next(error); }
  });

  app.get('/api/ecosystems', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'ecosystems.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/migration', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'migration.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/foodweb', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'foodweb.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/poi-radar', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'poi-radar.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/climate', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'climate.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/rest-nests', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'rest-nests.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/clamps', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'clamps.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/rules', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'rules.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/map', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'map.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  // Raster layers of the shared map (e.g. layers/freshwater.png), next to the gazetteer.
  app.get('/api/map/layers/:file', (req, res, next) => {
    if (!/^[a-z0-9-]+\.png$/.test(req.params.file)) return next(httpError(400, 'Invalid layer name.'));
    res.sendFile(join(resolve(rawDir, '..', 'map', 'layers'), req.params.file), error => { if (error) next(httpError(404, 'Layer not found.')); });
  });

  app.get('/api/map-index', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'map-index.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  // ?mode=group serves the group index; solo (analogs.json) is the default.
  const analogFile = req => (req.query.mode === 'group' ? 'analogs-group.json' : 'analogs.json');
  app.get('/api/analogs', async (req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, analogFile(req)), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/analogs/search', async (req, res, next) => {
    try {
      const query = typeof req.query.q === 'string' ? req.query.q.slice(0, 200) : '';
      const limit = Math.min(61, Math.max(1, Number(req.query.limit) || 12));
      const index = JSON.parse(await readFile(join(derivedDir, analogFile(req)), 'utf8'));
      res.json(searchAnalogs(index, query, { limit }));
    } catch (error) { next(error); }
  });

  app.get('/api/matchups', async (_req, res, next) => {
    try { res.json(JSON.parse(await readFile(join(derivedDir, 'matchups.json'), 'utf8'))); }
    catch (error) { next(error); }
  });

  app.get('/api/profiles', async (_req, res, next) => {
    try {
      await mkdir(rawDir, { recursive: true });
      const entries = await readdir(rawDir, { withFileTypes: true });
      const profiles = [];
      for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
        try {
          const manifest = await manifestAt(join(rawDir, entry.name));
          profiles.push({ id: entry.name, name: manifest.name, importedAt: manifest.importedAt, imageCount: manifest.images?.length || 0 });
        } catch { /* Skip incomplete folders without blocking imports. */ }
      }
      profiles.sort((a, b) => b.importedAt.localeCompare(a.importedAt));
      res.json(profiles);
    } catch (error) { next(error); }
  });

  app.get('/api/profiles/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid profile ID.');
      const directory = join(rawDir, id);
      const manifest = await manifestAt(directory);
      const profile = await readFile(join(directory, 'profile.txt'), 'utf8');
      res.json({ manifest, profile });
    } catch (error) { next(error); }
  });

  // A variant playable (e.g. megalania-arid) shows the images of the profile it was split from.
  async function rawIdFor(id) {
    try { await manifestAt(join(rawDir, id)); return id; }
    catch (error) {
      if (error.code !== 'ENOENT') throw error;
      const profile = JSON.parse(await readFile(join(derivedDir, 'profiles', `${id}.json`), 'utf8'));
      const rawId = profile.source?.rawId;
      if (!rawId || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawId)) throw error;
      return rawId;
    }
  }

  app.get('/api/profiles/:id/images/:file', async (req, res, next) => {
    try {
      const { id: requested, file } = req.params;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requested) || !safeImagePath(`images/${file}`)) throw httpError(400, 'Invalid image path.');
      const id = await rawIdFor(requested);
      const manifest = await manifestAt(join(rawDir, id));
      if (!manifest.images.some((image) => image.file === `images/${file}`)) throw httpError(404, 'Image not found.');
      res.sendFile(join(rawDir, id, 'images', file));
    } catch (error) { next(error); }
  });

  app.post('/api/profiles', upload.any(), async (req, res, next) => {
    let stage;
    let backup;
    try {
      const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
      const uploaded = req.files || [];
      const profileFiles = uploaded.filter(file => file.fieldname === 'profile');
      const files = uploaded.filter(file => file.fieldname === 'images');
      const profileFile = profileFiles[0];
      const id = slugify(name);
      if (!name || !id) throw httpError(400, 'Playable name is required and must contain Latin letters or numbers.');
      if (profileFiles.length !== 1 || !profileFile.size || uploaded.length !== profileFiles.length + files.length) throw httpError(400, 'Exactly one raw profile is required.');
      const imageMetadata = parseImages(req.body.imageMetadata);
      if (imageMetadata.length !== files.length) throw httpError(400, 'Image metadata does not match uploaded images.');
      const retained = parseImages(req.body.retainedImages);
      await mkdir(rawDir, { recursive: true });
      const target = join(rawDir, id);
      let existing = null;
      try { existing = await manifestAt(target); } catch (error) { if (error.code !== 'ENOENT') throw error; }
      if (existing && req.body.replace !== 'true') throw httpError(409, `${existing.name} already exists.`);
      if (!existing && retained.length) throw httpError(400, 'Cannot retain images from a missing profile.');
      if (existing && retained.length && req.body.sourceId !== id) throw httpError(400, 'Retained images do not belong to this profile.');

      stage = join(rawDir, `.stage-${randomUUID()}`);
      await mkdir(join(stage, 'images'), { recursive: true });
      await copyFile(profileFile.path, join(stage, 'profile.txt'));
      const images = [];
      const used = new Set();
      for (const item of retained) {
        if (!safeImagePath(item.file) || !existing?.images.some((image) => image.file === item.file)) throw httpError(400, 'Invalid retained image.');
        if (used.has(item.file)) throw httpError(400, 'Duplicate retained image.');
        used.add(item.file);
        await copyFile(join(target, item.file), join(stage, item.file));
        const original = existing.images.find((image) => image.file === item.file);
        images.push({ file: item.file, label: String(item.label || ''), originalFileName: original.originalFileName });
      }
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        const extension = await imageExtension(file);
        if (!extension) throw httpError(400, `Unsupported or invalid image: ${file.originalname}`);
        const metadata = imageMetadata[index];
        const base = slugify(String(metadata.label || '')) || slugify(file.originalname.replace(/\.[^.]+$/, '')) || 'image';
        let candidate = `images/${base}.${extension}`;
        let suffix = 2;
        while (used.has(candidate)) candidate = `images/${base}-${suffix++}.${extension}`;
        used.add(candidate);
        await copyFile(file.path, join(stage, candidate));
        images.push({ file: candidate, label: String(metadata.label || ''), originalFileName: file.originalname });
      }
      const manifest = { schemaVersion: 1, id, name, importedAt: new Date().toISOString(), profileFile: 'profile.txt', images };
      await writeFile(join(stage, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      if (existing) {
        backup = join(rawDir, `.backup-${randomUUID()}`);
        await rename(target, backup);
      }
      try { await rename(stage, target); stage = null; }
      catch (error) {
        if (backup) { await rename(backup, target); backup = null; }
        throw error;
      }
      if (backup) { await rm(backup, { recursive: true, force: true }); backup = null; }
      await buildProcessedData({ rawDir, processedDir: derivedDir });
      res.status(existing ? 200 : 201).json(manifest);
    } catch (error) { next(error); }
    finally {
      if (stage) await rm(stage, { recursive: true, force: true }).catch(() => {});
      await Promise.all((req.files || []).map(file => rm(file.path, { force: true }).catch(() => {})));
    }
  });

  app.delete('/api/profiles/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid profile ID.');
      const directory = join(rawDir, id);
      await manifestAt(directory);
      await rm(directory, { recursive: true });
      await buildProcessedData({ rawDir, processedDir: derivedDir });
      res.status(204).end();
    } catch (error) { next(error); }
  });

  // The Isle: a separate game, served straight from its curated files under data/isle/.
  app.get('/api/isle', async (_req, res, next) => {
    try {
      const { basics, playables } = await loadIsle(isleDir);
      res.json({ basics, count: playables.length, playables: playables.map(isleSummary) });
    } catch (error) { next(error); }
  });

  app.get('/api/isle/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid playable ID.');
      const { playables } = await loadIsle(isleDir);
      const index = playables.findIndex(playable => playable.id === id);
      if (index < 0) throw httpError(404, 'The Isle playable not found.');
      const neighbour = offset => isleSummary(playables[(index + offset + playables.length) % playables.length]);
      res.json({ ...playables[index], position: index + 1, count: playables.length, previous: neighbour(-1), next: neighbour(1) });
    } catch (error) { next(error); }
  });

  // Aquatic Update: the user's own suggestion, read straight from the Markdown drafts in projects/.
  app.get('/api/aquatic', async (_req, res, next) => {
    try {
      const { overview, profiles, habitat, relations } = await loadAquatic(aquaticDir);
      res.json({ ...overview, count: profiles.length, profiles: profiles.map(aquaticSummary), habitat, relations });
    } catch (error) { next(error); }
  });

  app.get('/api/aquatic/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid profile ID.');
      const { profiles } = await loadAquatic(aquaticDir);
      const index = profiles.findIndex(profile => profile.id === id);
      if (index < 0) throw httpError(404, 'Aquatic profile not found.');
      const neighbour = offset => aquaticSummary(profiles[(index + offset + profiles.length) % profiles.length]);
      res.json({ ...profiles[index], position: index + 1, count: profiles.length, previous: neighbour(-1), next: neighbour(1) });
    } catch (error) { next(error); }
  });

  // Eigener Realism-Server: the user's own server concept, read live from projects/realism-server/.
  app.get('/api/realism', async (_req, res, next) => {
    try { res.json(await loadRealism(realismDir)); }
    catch (error) { next(error); }
  });

  app.get('/api/realism/map', async (_req, res, next) => {
    try { res.json(await loadRealismMap(realismDir)); }
    catch (error) { next(error); }
  });

  app.get('/api/realism/map/base', async (_req, res, next) => {
    try {
      const image = await loadRealismBaseImage(realismDir);
      if (!image) throw httpError(404, 'Map image not found.');
      res.type(image.type).send(image.data);
    } catch (error) { next(error); }
  });

  // Aquatic staging: every profile of the suggestion as a Discord forum thread, English only.
  app.get('/api/staging', async (_req, res, next) => {
    try {
      const threads = await loadStaging(stagingDir);
      res.json({ limit: DISCORD_LIMIT, raster: RASTER.map(({ group, label }) => ({ group, label })), count: threads.length, threads: threads.map(stagingSummary) });
    } catch (error) { next(error); }
  });

  // Finished images of the staging profiles, such as the Preferred POIs maps in staging/maps/.
  app.get('/api/staging/media/:dir/:file', (req, res, next) => {
    const { dir, file } = req.params;
    if (dir !== 'maps' || !/^[a-z0-9-]+\.png$/.test(file)) return next(httpError(400, 'Invalid image name.'));
    res.sendFile(join(stagingDir, dir, file), error => { if (error) next(httpError(404, 'Image not found.')); });
  });

  app.get('/api/staging/:id', async (req, res, next) => {
    try {
      const id = req.params.id;
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw httpError(400, 'Invalid profile ID.');
      const threads = await loadStaging(stagingDir);
      const index = threads.findIndex(thread => thread.id === id);
      if (index < 0) throw httpError(404, 'Staging profile not found.');
      res.json({ ...threads[index], limit: DISCORD_LIMIT, position: index + 1, count: threads.length });
    } catch (error) { next(error); }
  });

  // Meine Dinos: the player's own dinosaurs with raw screenshots, photo and genetics.
  app.get('/api/herd', async (req, res, next) => {
    try {
      const playable = typeof req.query.playable === 'string' ? req.query.playable : '';
      const dinos = await herd.all();
      res.json(playable ? dinos.filter(dino => dino.playableId === playable) : dinos);
    } catch (error) { next(error); }
  });

  app.get('/api/herd/:id', async (req, res, next) => {
    try { res.json(await herd.read(req.params.id)); }
    catch (error) { next(error); }
  });

  // Creates a dino by name, or adds screenshots/photo to an existing one (by id, or by an existing name).
  app.post('/api/herd', upload.any(), async (req, res, next) => {
    try {
      const uploaded = req.files || [];
      if (uploaded.some(file => !['screenshots', 'photo'].includes(file.fieldname))) throw httpError(400, 'Unexpected upload field.');
      const photos = uploaded.filter(file => file.fieldname === 'photo');
      if (photos.length > 1) throw httpError(400, 'Only one photo per dino.');
      const id = typeof req.body.id === 'string' && req.body.id ? req.body.id : undefined;
      const dino = await herd.addFiles({ id, name: req.body.name, playable: req.body.playableId, screenshots: uploaded.filter(file => file.fieldname === 'screenshots'), photo: photos[0] ? { path: photos[0].path, originalname: uploadName(photos[0].originalname) } : null, proofs: { mutation: req.body.mutationProof, nesting: req.body.nestingProof } });
      res.status(201).json(dino);
    } catch (error) { next(error); }
    finally { await Promise.all((req.files || []).map(file => rm(file.path, { force: true }).catch(() => {}))); }
  });

  app.patch('/api/herd/:id', express.json({ limit: '1mb' }), async (req, res, next) => {
    try { res.json(await herd.update(req.params.id, req.body)); }
    catch (error) { next(error); }
  });

  app.delete('/api/herd/:id', async (req, res, next) => {
    try { await herd.remove(req.params.id); res.status(204).end(); }
    catch (error) { next(error); }
  });

  app.get('/api/herd/:id/files/*file', async (req, res, next) => {
    try { res.sendFile(await herd.filePath(req.params.id, [req.params.file].flat().join('/'))); }
    catch (error) { next(error); }
  });

  app.delete('/api/herd/:id/files/*file', async (req, res, next) => {
    try { res.json(await herd.removeFile(req.params.id, [req.params.file].flat().join('/'))); }
    catch (error) { next(error); }
  });

  // Galerie: every own image in data/gallery/, with what it shows and where it is used (dino photo, kill).
  const withUses = (image, uses) => ({ ...image, uses: uses.get(image.file) || [] });
  app.get('/api/gallery', async (_req, res, next) => {
    try {
      const [images, uses] = await Promise.all([gallery.list(), herd.galleryUses()]);
      res.json({ folder: 'data/gallery/', images: images.map(image => withUses(image, uses)) });
    } catch (error) { next(error); }
  });

  app.get('/api/gallery/files/:file', async (req, res, next) => {
    try { res.sendFile(await gallery.path(req.params.file)); }
    catch (error) { next(error); }
  });

  app.post('/api/gallery', upload.any(), async (req, res, next) => {
    try {
      const uploaded = req.files || [];
      if (!uploaded.length) throw httpError(400, 'Choose at least one image.');
      if (uploaded.some(file => file.fieldname !== 'images')) throw httpError(400, 'Unexpected upload field.');
      const added = await gallery.add(uploaded.map(file => ({ path: file.path, originalname: uploadName(file.originalname) })));
      res.status(201).json(added.map(image => ({ ...image, uses: [] })));
    } catch (error) { next(error); }
    finally { await Promise.all((req.files || []).map(file => rm(file.path, { force: true }).catch(() => {}))); }
  });

  app.patch('/api/gallery/:file', express.json({ limit: '64kb' }), async (req, res, next) => {
    try {
      if (Array.isArray(req.body?.dinos)) {
        const known = new Set((await herd.all()).map(dino => dino.id));
        const unknown = req.body.dinos.find(id => !known.has(id));
        if (unknown) throw httpError(400, `Unknown dino: ${unknown}`);
      }
      const image = await gallery.classify(req.params.file, req.body);
      res.json(withUses(image, await herd.galleryUses()));
    } catch (error) { next(error); }
  });

  // Deleting an image first unlinks it from every dino that uses it as photo or evidence photo.
  app.delete('/api/gallery/:file', async (req, res, next) => {
    try {
      await gallery.get(req.params.file);
      const unlinked = await herd.unlinkGallery(req.params.file);
      await gallery.remove(req.params.file);
      res.json({ unlinked });
    } catch (error) { next(error); }
  });

  app.use((error, _req, res, _next) => {
    const status = error.status || (error.code === 'ENOENT' ? 404 : error instanceof multer.MulterError ? 400 : 500);
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Unexpected server error.' : error.message });
  });
  return app;
}
