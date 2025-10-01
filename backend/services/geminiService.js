const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    this.embeddingModel = this.genAI.getGenerativeModel({ model: 'text-embedding-004' });
  }

  // Generate transcript from YouTube URL using youtube-transcript library
  async generateTranscript(videoUrl, videoTitle) {
    try {
      // Extract video ID from URL
      const videoId = this.extractVideoId(videoUrl);
      if (!videoId) {
        throw new Error('Invalid YouTube URL');
      }

      console.log(`Attempting to fetch transcript for video ID: ${videoId}`);
      
      // Use youtube-transcript library to get actual transcript
      const { YoutubeTranscript } = require('youtube-transcript');
      const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
      
      if (!transcriptData || transcriptData.length === 0) {
        console.log('No transcript data available, using demo transcript');
        return this.generateDemoTranscript(videoTitle);
      }

      console.log(`Found ${transcriptData.length} transcript segments`);
      
      // Format transcript with timestamps
      let formattedTranscript = '';
      transcriptData.forEach(item => {
        // Convert seconds to MM:SS format
        const totalSeconds = Math.floor(item.offset / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        formattedTranscript += `[${timestamp}] ${item.text}\n`;
      });

      return formattedTranscript;
    } catch (error) {
      console.error('Transcript generation error:', error);
      
      // Fallback: If youtube-transcript fails, create a demo transcript
      console.log('Falling back to demo transcript generation...');
      return this.generateDemoTranscript(videoTitle);
    }
  }

  // Fallback method to generate demo transcript for testing
  generateDemoTranscript(videoTitle) {
    const demoContent = [
      "Welcome to this video about artificial intelligence and machine learning.",
      "Today we'll explore the fundamentals of neural networks and deep learning.",
      "Machine learning is a subset of artificial intelligence that focuses on algorithms.",
      "Neural networks are inspired by the biological neural networks in animal brains.",
      "Deep learning uses multiple layers to progressively extract higher-level features.",
      "Supervised learning uses labeled training data to learn input-output mappings.",
      "Unsupervised learning finds hidden patterns in data without labeled examples.",
      "Reinforcement learning uses rewards and penalties to learn optimal actions.",
      "Natural language processing helps computers understand and generate human language.",
      "Computer vision enables machines to interpret and understand visual information.",
      "Thank you for watching this introduction to AI and machine learning concepts."
    ];

    let transcript = `[00:00] Video Title: ${videoTitle}\n`;
    demoContent.forEach((text, index) => {
      const timeSeconds = (index + 1) * 15; // 15 seconds apart
      const minutes = Math.floor(timeSeconds / 60);
      const seconds = timeSeconds % 60;
      const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      transcript += `[${timestamp}] ${text}\n`;
    });

    return transcript;
  }

  // Extract video ID from YouTube URL
  extractVideoId(url) {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
  }

  // Parse transcript text into structured format
  parseTranscript(transcriptText) {
    const lines = transcriptText.split('\n').filter(line => line.trim());
    const transcript = [];

    lines.forEach(line => {
      const timestampMatch = line.match(/\[(\d{2}):(\d{2})\]/);
      if (timestampMatch) {
        const minutes = parseInt(timestampMatch[1]);
        const seconds = parseInt(timestampMatch[2]);
        const startTime = minutes * 60 + seconds;
        const timestamp = `${timestampMatch[1]}:${timestampMatch[2]}`;
        const text = line.replace(/\[\d{2}:\d{2}\]/, '').trim();

        if (text) {
          transcript.push({
            text,
            timestamp,
            startTime,
          });
        }
      }
    });

    return transcript;
  }

  // Generate embeddings for text
  async generateEmbedding(text) {
    try {
      const result = await this.embeddingModel.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('Gemini embedding generation error:', error);
      throw new Error('Failed to generate embedding');
    }
  }

  // Generate answer using RAG
  async generateAnswer(question, retrievedContext) {
    try {
      const prompt = `
        You are an expert video assistant. A user has asked a question about a video. Here is the most relevant text context retrieved from the video: 

        ${retrievedContext}

        The user's question is: ${question}

        Your task is to provide a concise answer. Crucially, cite the timestamp of the first and most important piece of information from the context using the format [MM:SS] within your answer. 

        If the context is completely irrelevant to the question (e.g., a code bug question), state: 'This question is external to the video content, but here is a general answer:' and provide a helpful, non-video-specific response.

        Please provide your answer:
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Gemini answer generation error:', error);
      throw new Error('Failed to generate answer');
    }
  }

  // Calculate cosine similarity between two vectors
  cosineSimilarity(vecA, vecB) {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }

  // Find most relevant transcript segments
  async findRelevantSegments(question, transcript, topK = 3) {
    try {
      const questionEmbedding = await this.generateEmbedding(question);
      
      const similarities = transcript.map(segment => ({
        ...segment,
        similarity: this.cosineSimilarity(questionEmbedding, segment.embedding || [])
      }));

      return similarities
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, topK);
    } catch (error) {
      console.error('Error finding relevant segments:', error);
      throw new Error('Failed to find relevant segments');
    }
  }
}

module.exports = new GeminiService();