import mongoose from 'mongoose';

const datasetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a dataset name']
  },
  description: {
    type: String,
    default: ''
  },
  filePath: {
    type: String,
    required: [true, 'File path is required']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  fileType: {
    type: String,
    enum: ['xlsx', 'csv'],
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sheets: {
    type: [String],
    default: []
  },
  datasetType: {
    type: String,
    enum: ['forecast', 'insight'],
    default: 'forecast'
  },
  pageContent: {
    // Title section
    title: {
      type: String,
      default: ''
    },
    subtitle: {
      type: String,
      default: ''
    },
    // KPIs section
    kpis: [{
      value: String,
      label: String
    }],
    // Intro section
    introTitle: {
      type: String,
      default: ''
    },
    introDescription: {
      type: String,
      default: ''
    },
    // Drivers & Challenges section
    drivers: [String],
    challenges: [String],
    // Insights section
    insights: [String],
    // Tabs configuration
    tabs: [{
      key: String,
      label: String,
      content: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
      },
      // Sections for insight type (collapsible headings)
      sections: [{
        heading: String,
        content: {
          type: mongoose.Schema.Types.Mixed,
          default: {}
        },
        charts: [{
          title: String,
          embedCode: String
        }]
      }]
    }],
    // Charts - array of chart embed codes (iframes, scripts, etc.)
    charts: [{
      title: String,
      embedCode: String,
      position: {
        type: String,
        enum: ['intro', 'executive', 'method', 'defs', 'custom'],
        default: 'custom'
      }
    }],
    // Categories (for forecast type)
    categories: [String],
    // Related reports
    relatedReports: [{
      name: String,
      link: String
    }]
  }
}, {
  timestamps: true
});

const Dataset = mongoose.model('Dataset', datasetSchema);

export default Dataset;

