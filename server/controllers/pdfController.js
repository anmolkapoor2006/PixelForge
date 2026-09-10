const { PrismaClient } = require('@prisma/client');
const { PDFDocument } = require('pdf-lib');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

exports.uploadPdf = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF uploaded.' });
    }

    const { originalname, size, filename } = req.file;
    const userId = req.user ? req.user.id : null;

    const pdf = await prisma.pdfAsset.create({
      data: {
        userId,
        originalName: originalname,
        originalSize: size,
        filePath: filename,
      },
    });

    res.status(201).json({ message: 'PDF uploaded successfully.', pdf });
  } catch (error) {
    console.error('PDF upload error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.compressPdf = async (req, res) => {
  try {
    const { id } = req.params;
    
    const pdf = await prisma.pdfAsset.findUnique({ where: { id: parseInt(id) } });
    if (!pdf) return res.status(404).json({ error: 'PDF not found.' });

    const inputPath = path.join(__dirname, '../uploads', pdf.filePath);
    const outputFilename = `compressed_${Date.now()}.pdf`;
    const outputPath = path.join(__dirname, '../uploads', outputFilename);

    const pdfBytes = fs.readFileSync(inputPath);
    // Since true PDF compression in JS is complex, we use pdf-lib to re-save it,
    // which often strips some metadata and unreferenced objects.
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    
    // Attempting some basic optimization by saving without object streams etc if requested
    const savedBytes = await pdfDoc.save({ useObjectStreams: false });
    fs.writeFileSync(outputPath, savedBytes);
    
    const processedStats = fs.statSync(outputPath);

    const updatedPdf = await prisma.pdfAsset.update({
      where: { id: parseInt(id) },
      data: {
        processedPath: outputFilename,
        processedSize: processedStats.size,
        compressedSize: processedStats.size,
        pageCount: pdfDoc.getPageCount(),
      },
    });

    res.json({ message: 'PDF processed successfully', pdf: updatedPdf });
  } catch (error) {
    console.error('PDF process error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.getHistory = async (req, res) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const pdfs = await prisma.pdfAsset.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(pdfs);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};

exports.deletePdf = async (req, res) => {
  try {
    const { id } = req.params;
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

    const pdf = await prisma.pdfAsset.findUnique({ where: { id: parseInt(id) } });
    if (!pdf || pdf.userId !== req.user.id) {
      return res.status(404).json({ error: 'PDF not found.' });
    }

    if (pdf.filePath) {
      const p = path.join(__dirname, '../uploads', pdf.filePath);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    if (pdf.processedPath) {
      const p = path.join(__dirname, '../uploads', pdf.processedPath);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }

    await prisma.pdfAsset.delete({ where: { id: parseInt(id) } });
    res.json({ message: 'PDF deleted.' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
};
