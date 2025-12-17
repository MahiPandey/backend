import Dataset from '../models/Dataset.js';
import { parseExcelFile, parseCSVFile } from '../utils/parseExcel.js';
import path from 'path';
import fs from 'fs';

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { name, description } = req.body;
    const file = req.file;
    const fileExt = path.extname(file.originalname).toLowerCase();
    const fileType = fileExt === '.csv' ? 'csv' : 'xlsx';

    if (!name) {
      // Delete uploaded file if name is missing
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: 'Dataset name is required' });
    }

    let sheets = [];
    
    try {
      if (fileType === 'csv') {
        const parsed = parseCSVFile(file.path);
        sheets = parsed.sheetNames;
      } else {
        const parsed = parseExcelFile(file.path);
        sheets = parsed.sheetNames;
      }
    } catch (parseError) {
      // Delete file if parsing fails
      fs.unlinkSync(file.path);
      return res.status(400).json({ message: `Error parsing file: ${parseError.message}` });
    }

    const dataset = await Dataset.create({
      name,
      description: description || '',
      filePath: file.path,
      fileName: file.originalname,
      fileType,
      uploadedBy: req.user._id,
      sheets
    });

    res.status(201).json({
      message: 'File uploaded successfully',
      dataset: {
        id: dataset._id,
        name: dataset.name,
        description: dataset.description,
        fileName: dataset.fileName,
        fileType: dataset.fileType,
        sheets: dataset.sheets,
        createdAt: dataset.createdAt
      }
    });
  } catch (error) {
    // Clean up file if database operation fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;
    const dataset = await Dataset.findById(id);

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(dataset.filePath)) {
      fs.unlinkSync(dataset.filePath);
    }

    // Delete from database
    await Dataset.findByIdAndDelete(id);

    res.json({ message: 'Dataset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const listFiles = async (req, res) => {
  try {
    const datasets = await Dataset.find()
      .populate('uploadedBy', 'email')
      .select('-filePath')
      .sort({ createdAt: -1 });

    res.json({
      datasets: datasets.map(dataset => ({
        id: dataset._id,
        name: dataset.name,
        description: dataset.description,
        fileName: dataset.fileName,
        fileType: dataset.fileType,
        sheets: dataset.sheets,
        uploadedBy: dataset.uploadedBy.email,
        createdAt: dataset.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

