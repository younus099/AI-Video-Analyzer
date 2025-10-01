# YouTube AI Summarizer and Analyzer

A full-stack MERN application that allows users to search YouTube videos, ask questions about the content, and jump to the exact moment where answers are found using AI-powered analysis.

## Features

- **YouTube Video Search**: Search for videos using the YouTube Data API
- **Video Processing**: Automatically generate timestamped transcripts using Gemini AI
- **AI-Powered Q&A**: Ask questions about video content and get accurate answers
- **Smart Navigation**: Click on timestamps to jump to specific moments in videos
- **Vector Embeddings**: Advanced semantic search using RAG (Retrieval-Augmented Generation)
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React.js, CSS3
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **AI Services**: Google Gemini API
- **Video API**: YouTube Data API v3
- **Video Player**: YouTube IFrame Player API

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn package manager

You'll also need API keys for:
- Google Gemini API
- YouTube Data API v3

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "AI Youtube Summarizer and Analyser"
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   
   Create a `.env` file in the backend directory based on `.env.example`:
   ```bash
   cd ../backend
   cp .env.example .env
   ```
   
   Update the `.env` file with your actual API keys:
   ```env
   MONGODB_URI=mongodb://localhost:27017/youtube-summarizer
   GEMINI_API_KEY=your_gemini_api_key_here
   YOUTUBE_API_KEY=your_youtube_api_key_here
   PORT=5000
   NODE_ENV=development
   ```

## Getting API Keys

### YouTube Data API v3
1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the YouTube Data API v3
4. Create credentials (API key)
5. Copy the API key to your `.env` file

### Google Gemini API
1. Visit [Google AI Studio](https://makersuite.google.com/)
2. Create an API key
3. Copy the API key to your `.env` file

## Running the Application

1. **Start MongoDB**
   Make sure MongoDB is running on your system

2. **Start the Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

3. **Start the Frontend Development Server**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000`

## Usage

1. **Search for Videos**: Use the search interface to find YouTube videos by keyword
2. **Process Videos**: Enter a YouTube URL to analyze and generate a timestamped transcript
3. **Ask Questions**: Once a video is processed, ask questions about its content
4. **Navigate by Timestamp**: Click on timestamps in AI responses to jump to specific moments
5. **Menu Options**: Click the layers button to access additional features (coming soon)

## API Endpoints

### GET `/api/videos/search`
Search for YouTube videos
- Query parameter: `q` (search query)
- Returns: List of video results with metadata

### POST `/api/videos/process`
Process a YouTube video and generate transcript
- Body: `{ url: "youtube_url" }`
- Returns: Processed video with transcript segments

### POST `/api/videos/ask`
Ask questions about a processed video
- Body: `{ videoId: "video_id", question: "your_question" }`
- Returns: AI-generated answer with relevant timestamps

### GET `/api/videos/:videoId`
Get details and transcript for a specific video
- Parameter: `videoId`
- Returns: Complete video data including transcript

## Project Structure

```
backend/
├── models/          # MongoDB schemas
├── routes/          # API route handlers
├── services/        # External service integrations
├── server.js        # Express server setup
└── package.json

frontend/
├── public/          # Static files
├── src/
│   ├── components/  # React components
│   ├── App.js       # Main application component
│   ├── App.css      # Main styles
│   └── index.js     # React entry point
└── package.json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

If you encounter any issues or have questions, please open an issue on the GitHub repository."# AI-Video-Analyzer" 
