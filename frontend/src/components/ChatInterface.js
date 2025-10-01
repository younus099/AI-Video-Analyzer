import React, { useState, useRef, useEffect } from 'react';
import './ChatInterface.css';

const ChatInterface = ({ currentVideo, onTimestampClick }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !currentVideo) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/videos/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoId: currentVideo.videoId,
          question: userMessage.content,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: data.answer,
          segments: data.segments,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const errorMessage = {
          id: Date.now() + 1,
          type: 'error',
          content: `Error: ${data.error}`,
          timestamp: new Date().toLocaleTimeString(),
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'error',
        content: 'Failed to get response. Please check your connection.',
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTimestampClickInternal = (timestamp) => {
    onTimestampClick(timestamp);
  };

  const renderMessageContent = (message) => {
    if (message.type === 'ai') {
      // Replace timestamps with clickable links
      const timestampRegex = /\[(\d{2}:\d{2})\]/g;
      const parts = message.content.split(timestampRegex);
      
      return parts.map((part, index) => {
        if (part.match(/^\d{2}:\d{2}$/)) {
          return (
            <button
              key={index}
              className="timestamp-link"
              onClick={() => handleTimestampClickInternal(part)}
            >
              [{part}]
            </button>
          );
        }
        return part;
      });
    }
    return message.content;
  };

  return (
    <div className="chat-interface">
      <div className="card chat-card">
        <div className="chat-header">
          <h2>Ask Questions</h2>
          {currentVideo && (
            <p className="current-video">
              Asking about: {currentVideo.title?.substring(0, 40)}...
            </p>
          )}
        </div>

        <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-chat">
              <div className="empty-chat-icon">💬</div>
              <p>
                {currentVideo 
                  ? 'Ask me anything about this video!' 
                  : 'Select a video to start asking questions'
                }
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div key={message.id} className={`message ${message.type}`}>
              <div className="message-content">
                {renderMessageContent(message)}
              </div>
              <div className="message-timestamp">{message.timestamp}</div>
              
              {message.segments && message.segments.length > 0 && (
                <div className="relevant-segments">
                  <h4>Relevant segments:</h4>
                  {message.segments.map((segment, index) => (
                    <div key={index} className="segment">
                      <button
                        className="segment-timestamp"
                        onClick={() => handleTimestampClickInternal(segment.timestamp)}
                      >
                        [{segment.timestamp}]
                      </button>
                      <span className="segment-text">{segment.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="message ai loading">
              <div className="message-content">
                <span className="spinner"></span>
                <span>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="chat-form">
          <div className="input-group">
            <input
              type="text"
              placeholder={
                currentVideo 
                  ? "Ask a question about this video..."
                  : "Select a video first..."
              }
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="input chat-input"
              disabled={!currentVideo || isLoading}
            />
            <button 
              type="submit" 
              className="btn send-btn"
              disabled={!currentVideo || !inputValue.trim() || isLoading}
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;