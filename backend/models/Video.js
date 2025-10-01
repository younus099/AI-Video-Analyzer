const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  videoId: {
    type: String,
    required: true,
    unique: true,
  },
  url: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  duration: {
    type: String,
    default: '',
  },
  channelTitle: {
    type: String,
    default: '',
  },
  thumbnail: {
    type: String,
    default: '',
  },
  transcript: [{
    text: {
      type: String,
      required: true,
    },
    timestamp: {
      type: String,
      required: true,
    },
    startTime: {
      type: Number,
      required: true,
    },
    embedding: {
      type: [Number],
      default: [],
    }
  }],
  processedAt: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient searching
videoSchema.index({ videoId: 1 });
videoSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Video', videoSchema);