const express = require('express');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/auth');
const { uploadImages, UPLOAD_DIR } = require('../middleware/upload');
const { analyzeImage, generateHistory } = require('../services/googleAI');

const router = express.Router();

router.use(authMiddleware);

// Analyze uploaded image
router.post('/analyze', uploadImages, async (req, res) => {
  try {
    let imagePath = null;

    if (req.files?.image_front?.[0]) {
      imagePath = path.join(UPLOAD_DIR, req.files.image_front[0].filename);
    } else if (req.files?.image_back?.[0]) {
      imagePath = path.join(UPLOAD_DIR, req.files.image_back[0].filename);
    }

    if (!imagePath) {
      return res.status(400).json({ error: 'Se requiere al menos una imagen para analizar' });
    }

    const result = await analyzeImage(imagePath);

    // Return uploaded filenames along with analysis
    const uploadedFiles = {};
    if (req.files?.image_front?.[0]) {
      uploadedFiles.image_front = req.files.image_front[0].filename;
    }
    if (req.files?.image_back?.[0]) {
      uploadedFiles.image_back = req.files.image_back[0].filename;
    }

    res.json({ ...result, uploadedFiles });
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Error durante el análisis' });
  }
});

// Generate historical research for an item
router.post('/history', async (req, res) => {
  try {
    const result = await generateHistory(req.body);
    res.json(result);
  } catch (error) {
    console.error('History generation error:', error);
    res.status(500).json({ error: 'Error al generar investigación histórica' });
  }
});

module.exports = router;
