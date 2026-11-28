const router = require('express').Router();
const mongoose = require('mongoose');
const Scan = require('../models/Scan');
const { analyze } = require('../services/analyzer');

router.post('/', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || url.length > 2000) return res.status(400).json({ error: 'A valid URL is required' });
  try {
    const result = await analyze(url);
    res.status(201).json(await Scan.create(result));
  } catch (e) {
    res.status(400).json({ error: e.message || 'Scan failed' });
  }
});

router.get('/', async (_, res) => {
  const scans = await Scan.find({}, 'url finalUrl score loadTimeMs createdAt').sort({ createdAt: -1 }).limit(50);
  res.json(scans);
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  const scan = await Scan.findById(req.params.id);
  scan ? res.json(scan) : res.status(404).json({ error: 'Scan not found' });
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' });
  await Scan.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
