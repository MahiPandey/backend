import Dataset from '../models/Dataset.js';
import { getSheetData, parseCSVFile } from '../utils/parseExcel.js';

export const getAllDatasets = async (req, res) => {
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
        datasetType: dataset.datasetType,
        pageContent: dataset.pageContent || {},
        createdAt: dataset.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDatasetById = async (req, res) => {
  try {
    const { id } = req.params;
    const dataset = await Dataset.findById(id)
      .populate('uploadedBy', 'email')
      .select('-filePath');

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    res.json({
      dataset: {
        id: dataset._id,
        name: dataset.name,
        description: dataset.description,
        fileName: dataset.fileName,
        fileType: dataset.fileType,
        sheets: dataset.sheets,
        uploadedBy: dataset.uploadedBy.email,
        datasetType: dataset.datasetType,
        pageContent: dataset.pageContent || {},
        createdAt: dataset.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDatasetData = async (req, res) => {
  try {
    const { id } = req.params;
    const { sheet } = req.query;

    const dataset = await Dataset.findById(id);

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    let data;

    if (dataset.fileType === 'csv') {
      const parsed = parseCSVFile(dataset.filePath);
      data = parsed.data;
    } else {
      // Excel file
      const sheetName = sheet || dataset.sheets[0];
      if (!dataset.sheets.includes(sheetName)) {
        return res.status(400).json({ message: 'Sheet not found' });
      }
      data = await getSheetData(dataset.filePath, sheetName);
    }

    res.json({
      dataset: {
        id: dataset._id,
        name: dataset.name,
        sheet: sheet || dataset.sheets[0],
        data
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

