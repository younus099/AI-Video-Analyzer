import React, { useState } from 'react';
import './SearchInterface.css';

const SearchInterface = ({ onVideoSelect }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(`/api/videos/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      
      if (response.ok) {
        setSearchResults(data.videos);
      } else {
        console.error('Search failed:', data.error);
        alert('Search failed. Please try again.');
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Search failed. Please check your connection.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleProcessVideo = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsProcessing(true);
    try {
      const response = await fetch('/api/videos/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: urlInput }),
      });
      const data = await response.json();
      
      if (response.ok) {
        // Add videoId to the video object for consistency
        const videoWithId = { ...data.video, videoId: data.video.videoId };
        onVideoSelect(videoWithId);
        setUrlInput('');
        alert('Video processed successfully!');
      } else {
        console.error('Processing failed:', data.error);
        alert(`Processing failed: ${data.error}`);
      }
    } catch (error) {
      console.error('Processing error:', error);
      alert('Processing failed. Please check your connection.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVideoClick = (video) => {
    onVideoSelect(video);
  };

  return (
    <div className="search-interface">
      <div className="card">
        <h2>Process YouTube Video</h2>
        <form onSubmit={handleProcessVideo} className="url-form">
          <div className="input-group">
            <input
              type="url"
              placeholder="Enter YouTube URL to analyze..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="input url-input"
              disabled={isProcessing}
            />
            <button 
              type="submit" 
              className="btn process-btn"
              disabled={isProcessing || !urlInput.trim()}
            >
              {isProcessing ? <span className="spinner"></span> : 'Process'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Search YouTube</h2>
        <form onSubmit={handleSearch} className="search-form">
          <div className="input-group">
            <input
              type="text"
              placeholder="Search for videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input search-input"
              disabled={isSearching}
            />
            <button 
              type="submit" 
              className="btn search-btn"
              disabled={isSearching || !searchQuery.trim()}
            >
              {isSearching ? <span className="spinner"></span> : 'Search'}
            </button>
          </div>
        </form>

        {searchResults.length > 0 && (
          <div className="search-results">
            <h3>Search Results</h3>
            <div className="results-list">
              {searchResults.map((video) => (
                <div 
                  key={video.videoId} 
                  className="result-item"
                  onClick={() => handleVideoClick(video)}
                >
                  <img 
                    src={video.thumbnail} 
                    alt={video.title}
                    className="result-thumbnail"
                  />
                  <div className="result-content">
                    <h4 className="result-title">{video.title}</h4>
                    <p className="result-channel">{video.channelTitle}</p>
                    <p className="result-description">
                      {video.description.substring(0, 100)}...
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchInterface;