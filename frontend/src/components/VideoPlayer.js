import React from 'react';
import YouTube from 'react-youtube';
import './VideoPlayer.css';

const VideoPlayer = ({ video, onPlayerReady }) => {
  const handlePlayerReady = (event) => {
    const player = event.target;
    onPlayerReady(player);
  };

  const opts = {
    height: '390',
    width: '100%',
    playerVars: {
      autoplay: 0,
      modestbranding: 1,
      rel: 0,
    },
  };

  if (!video) {
    return (
      <div className="video-player">
        <div className="card">
          <div className="no-video">
            <div className="no-video-icon">📺</div>
            <h3>No Video Selected</h3>
            <p>Search for a video or enter a YouTube URL to get started</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="video-player">
      <div className="card">
        <div className="video-container">
          <YouTube
            videoId={video.videoId}
            opts={opts}
            onReady={handlePlayerReady}
            className="youtube-player"
          />
        </div>
        
        <div className="video-info">
          <h3 className="video-title">{video.title}</h3>
          {video.channelTitle && (
            <p className="video-channel">By {video.channelTitle}</p>
          )}
          {video.description && (
            <div className="video-description">
              <p>{video.description.substring(0, 200)}...</p>
            </div>
          )}
          
          <div className="video-stats">
            {video.duration && (
              <span className="stat-item">Duration: {video.duration}</span>
            )}
            {video.transcriptLength && (
              <span className="stat-item">
                Transcript segments: {video.transcriptLength}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;