import Dataset from '../models/Dataset.js';

// Get page content for a dataset
export const getPageContent = async (req, res) => {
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
        datasetType: dataset.datasetType,
        pageContent: dataset.pageContent || {}
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update page content for a dataset (Admin only)
export const updatePageContent = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Update page content request:', { id, body: req.body });
    
    const {
      datasetType,
      title,
      subtitle,
      kpis,
      introTitle,
      introDescription,
      drivers,
      challenges,
      insights,
      tabs,
      charts,
      categories,
      relatedReports
    } = req.body;

    if (!id) {
      return res.status(400).json({ message: 'Dataset ID is required' });
    }

    const dataset = await Dataset.findById(id);

    if (!dataset) {
      return res.status(404).json({ message: 'Dataset not found' });
    }

    // Update dataset type if provided
    if (datasetType !== undefined) {
      dataset.datasetType = datasetType;
    }

    // Initialize pageContent if it doesn't exist
    if (!dataset.pageContent) {
      dataset.pageContent = {};
    }

    // Update page content fields (only update if provided)
    if (title !== undefined) dataset.pageContent.title = title;
    if (subtitle !== undefined) dataset.pageContent.subtitle = subtitle;
    if (kpis !== undefined) dataset.pageContent.kpis = kpis;
    if (introTitle !== undefined) dataset.pageContent.introTitle = introTitle;
    if (introDescription !== undefined) dataset.pageContent.introDescription = introDescription;
    if (drivers !== undefined) dataset.pageContent.drivers = drivers;
    if (challenges !== undefined) dataset.pageContent.challenges = challenges;
    if (insights !== undefined) dataset.pageContent.insights = insights;
    if (tabs !== undefined) dataset.pageContent.tabs = tabs;
    if (charts !== undefined) dataset.pageContent.charts = charts;
    if (categories !== undefined) dataset.pageContent.categories = categories;
    if (relatedReports !== undefined) dataset.pageContent.relatedReports = relatedReports;

    await dataset.save();

    console.log('Page content updated successfully for dataset:', dataset._id);

    res.json({
      message: 'Page content updated successfully',
      dataset: {
        id: dataset._id,
        name: dataset.name,
        datasetType: dataset.datasetType,
        pageContent: dataset.pageContent
      }
    });
  } catch (error) {
    console.error('Error updating page content:', error);
    res.status(500).json({ message: error.message || 'Internal server error' });
  }
};

