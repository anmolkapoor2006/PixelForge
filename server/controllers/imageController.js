const { PrismaClient } = require('@prisma/client');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded.' });
    }

    const { originalname, size, filename, path: filepath } = req.file;
    const userId = req.user ? req.user.id : null;

    const image = await prisma.image.create({
      data: {
        userId,
        originalName: originalname,
        originalSize: size,
        filePath: filename,
      },
    });

    res.status(201).json({ message: 'Image uploaded successfully.', image });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.processImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { quality = 80, width, format = 'webp' } = req.body;
    
    const image = await prisma.image.findUnique({ where: { id: parseInt(id) } });
    if (!image) return res.status(404).json({ error: 'Image not found.' });

    const inputPath = path.join(__dirname, '../uploads', image.filePath);
    const outputFilename = `processed_${Date.now()}.${format}`;
    const outputPath = path.join(__dirname, '../uploads', outputFilename);

    let pipeline = sharp(inputPath);

    if (width) {
      pipeline = pipeline.resize({ width: parseInt(width) });
    }

    if (format === 'webp') {
      pipeline = pipeline.webp({ quality: parseInt(quality) });
    } else if (format === 'jpeg' || format === 'jpg') {
      pipeline = pipeline.jpeg({ quality: parseInt(quality) });
    } else if (format === 'png') {
      pipeline = pipeline.png({ quality: parseInt(quality) });
    }

    await pipeline.toFile(outputPath);
    const processedStats = fs.statSync(outputPath);

    const updatedImage = await prisma.image.update({
      where: { id: parseInt(id) },
      data: {
        processedPath: outputFilename,
        processedSize: processedStats.size,
        compressedSize: processedStats.size,
      },
    });

    res.json({ message: 'Image processed successfully', image: updatedImage });
  } catch (error) {
    console.error('Image process error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const images = await prisma.image.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(images);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const image = await prisma.image.findUnique({ where: { id: parseInt(id) } });
    if (!image || image.userId !== req.user.id) {
      return res.status(404).json({ error: 'Image not found.' });
    }

    if (image.filePath) {
      const p = path.join(__dirname, '../uploads', image.filePath);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    if (image.processedPath) {
      const p = path.join(__dirname, '../uploads', image.processedPath);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }

    await prisma.image.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'Image deleted.' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};
