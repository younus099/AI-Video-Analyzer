import React, { useState } from 'react';
import './App.css';
import SearchInterface from './components/SearchInterface';
import VideoPlayer from './components/VideoPlayer';
import ChatInterface from './components/ChatInterface';
import MenuBar from './components/MenuBar';

function App() {
  const [currentVideo, setCurrentVideo] = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [playerRef, setPlayerRef] = useState(null);

  const handleVideoSelect = (video) => {
    setCurrentVideo(video);
  };

  const handleTimestampClick = (timestamp) => {
    if (playerRef) {
      // Convert MM:SS to seconds
      const [minutes, seconds] = timestamp.split(':').map(Number);
      const timeInSeconds = minutes * 60 + seconds;
      playerRef.seekTo(timeInSeconds);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1>YouTube AI Summarizer</h1>
          <button 
            className="layers-btn" 
            onClick={() => setShowMenu(!showMenu)}
            aria-label="Toggle menu"
          >
            <div className="layers-icon">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>
        {showMenu && <MenuBar />}
      </header>

      <main className="main-content">
        <div className="content-grid">
          <div className="left-panel">
            <SearchInterface onVideoSelect={handleVideoSelect} />
            <ChatInterface 
              currentVideo={currentVideo} 
              onTimestampClick={handleTimestampClick}
            />
          </div>
          
          <div className="right-panel">
            <VideoPlayer 
              video={currentVideo} 
              onPlayerReady={setPlayerRef}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;