import { useState } from 'react';
import SpeechRecorder from './components/SpeechRecorder';
import FeedbackDisplay from './components/FeedbackDisplay';
import './App.css';

const BACKEND_URL = 'https://vocab-1-0xel.onrender.com';

function App() {
  const [transcription, setTranscription] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const handleTranscriptionComplete = async (text) => {
    if (!text.trim()) {
      setError('No speech detected. Please try again.');
      return;
    }

    setTranscription(text);
    setError('');
    setLoading(true);
    setFeedback(null);

    try {
      const response = await fetch(`${BACKEND_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze text');
      }

      const data = await response.json();
      setFeedback(data);
      
      // Save to history
      setHistory(prev => [{
        id: Date.now(),
        text,
        feedback: data,
        timestamp: new Date().toLocaleTimeString()
      }, ...prev].slice(0, 10));
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setTranscription('');
    setFeedback(null);
    setError('');
  };

  const handleDeleteHistory = (id, event) => {
    event.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to delete all history?')) {
      setHistory([]);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Speak Fluent English</h1>
        <p>Get instant feedback on your English speaking with AI coaching</p>
      </header>

      <main className="app-main">
        <div className="recorder-section">
          <SpeechRecorder 
            onTranscriptionComplete={handleTranscriptionComplete}
            isLoading={loading}
          />
        </div>

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {transcription && (
          <div className="transcription-section">
            <h3>Your sentence:</h3>
            <p className="transcription-text">"{transcription}"</p>
          </div>
        )}

        {loading && (
          <div className="loading-section">
            <div className="spinner"></div>
            <p>Analyzing your speech...</p>
          </div>
        )}

        {feedback && (
          <div className="feedback-section">
            <div className="button-group">
              <button className="btn btn-primary" onClick={handleReset}>
                Try Another Sentence
              </button>
            </div>
            <FeedbackDisplay feedback={feedback} />
          </div>
        )}

        {history.length > 0 && !feedback && (
          <div className="history-section">
            <div className="history-header">
              <h3>Recent Sentences</h3>
              <button className="btn-clear-history" onClick={handleClearAllHistory}>
                Clear All
              </button>
            </div>
            <div className="history-list">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  className="history-item"
                  onClick={() => {
                    setTranscription(item.text);
                    setFeedback(item.feedback);
                  }}
                >
                  <div className="history-content">
                    <p className="history-text">"{item.text}"</p>
                    <div className="history-meta">
                      <span className="history-time">{item.timestamp}</span>
                      <span className="history-score">Score: {item.feedback.score}/10</span>
                    </div>
                  </div>
                  <button 
                    className="btn-delete-item"
                    onClick={(e) => handleDeleteHistory(item.id, e)}
                    title="Delete this sentence"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Made to help you master English</p>
      </footer>
    </div>
  );
}

export default App;
