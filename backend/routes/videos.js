const express = require('express');
const router = express.Router();
const Video = require('../models/Video');
const youtubeService = require('../services/youtubeService');
const geminiService = require('../services/geminiService');

// GET /api/videos/search - Search YouTube videos
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const videos = await youtubeService.searchVideos(q);
    res.json({ videos });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search videos' });
  }
});

// POST /api/videos/process - Process YouTube video and extract transcript
router.post('/process', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({ error: 'YouTube URL is required' });
    }

    // Extract video ID from URL
    const videoId = youtubeService.extractVideoId(url);
    if (!videoId) {
      return res.status(400).json({ error: 'Invalid YouTube URL' });
    }

    // Check if video already exists in database
    let existingVideo = await Video.findOne({ videoId });
    if (existingVideo) {
      return res.json({ 
        message: 'Video already processed',
        video: existingVideo 
      });
    }

    // Get video details from YouTube API
    const videoDetails = await youtubeService.getVideoDetails(videoId);

    // Generate transcript using Gemini
    const transcriptText = await geminiService.generateTranscript(url, videoDetails.title);
    const parsedTranscript = geminiService.parseTranscript(transcriptText);

    // Generate embeddings for each transcript segment
    const transcriptWithEmbeddings = await Promise.all(
      parsedTranscript.map(async (segment) => {
        try {
          const embedding = await geminiService.generateEmbedding(segment.text);
          return { ...segment, embedding };
        } catch (error) {
          console.error('Error generating embedding for segment:', error);
          return { ...segment, embedding: [] };
        }
      })
    );

    // Save to database
    const video = new Video({
      videoId,
      url,
      title: videoDetails.title,
      description: videoDetails.description,
      duration: videoDetails.duration,
      channelTitle: videoDetails.channelTitle,
      thumbnail: videoDetails.thumbnail,
      transcript: transcriptWithEmbeddings,
    });

    await video.save();

    res.json({ 
      message: 'Video processed successfully',
      video: {
        videoId: video.videoId,
        title: video.title,
        description: video.description,
        duration: video.duration,
        channelTitle: video.channelTitle,
        thumbnail: video.thumbnail,
        transcriptLength: video.transcript.length
      }
    });
  } catch (error) {
    console.error('Process error:', error);
    res.status(500).json({ error: 'Failed to process video' });
  }
});

// POST /api/videos/ask - Ask question about video content
router.post('/ask', async (req, res) => {
  try {
    const { videoId, question } = req.body;
    
    if (!videoId || !question) {
      return res.status(400).json({ error: 'VideoId and question are required' });
    }

    // Retrieve video from database
    const video = await Video.findOne({ videoId });
    if (!video) {
      return res.status(404).json({ error: 'Video not found. Please process the video first.' });
    }

    // Find relevant transcript segments using RAG
    const relevantSegments = await geminiService.findRelevantSegments(
      question, 
      video.transcript
    );

    if (relevantSegments.length === 0) {
      return res.json({
        answer: 'No relevant information found in the video transcript for your question.',
        segments: []
      });
    }

    // Prepare context for answer generation
    const context = relevantSegments
      .map(segment => `[${segment.timestamp}] ${segment.text}`)
      .join('\n');

    // Generate answer using Gemini
    const answer = await geminiService.generateAnswer(question, context);

    res.json({
      answer,
      segments: relevantSegments.map(segment => ({
        text: segment.text,
        timestamp: segment.timestamp,
        startTime: segment.startTime,
        similarity: segment.similarity
      }))
    });
  } catch (error) {
    console.error('Ask error:', error);
    res.status(500).json({ error: 'Failed to generate answer' });
  }
});

// GET /api/videos/:videoId - Get video details and transcript
router.get('/:videoId', async (req, res) => {
  try {
    const { videoId } = req.params;
    
    const video = await Video.findOne({ videoId });
    if (!video) {
      return res.status(404).json({ error: 'Video not found' });
    }

    res.json({ video });
  } catch (error) {
    console.error('Get video error:', error);
    res.status(500).json({ error: 'Failed to get video' });
  }
});

module.exports = router;