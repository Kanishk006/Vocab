import { useState, useRef, useEffect } from 'react';
import './SpeechRecorder.css';

function SpeechRecorder({ onTranscriptionComplete, isLoading }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);
  const [browserSupport, setBrowserSupport] = useState(true);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setBrowserSupport(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('');
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptSegment + ' ';
        } else {
          interimTranscript += transcriptSegment;
        }
      }

      setTranscript(finalTranscript || interimTranscript);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech') {
        setTranscript('');
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (transcript.trim()) {
        onTranscriptionComplete(transcript.trim());
      }
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const handleClear = () => {
    setTranscript('');
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    setIsListening(false);
  };

  if (!browserSupport) {
    return (
      <div className="speech-recorder error">
        <p>Your browser doesn't support the Web Speech API</p>
        <p>Please use Chrome, Edge, or Safari</p>
      </div>
    );
  }

  return (
    <div className="speech-recorder">
      <div className={`recorder-card ${isListening ? 'listening' : ''}`}>
        <div className="recorder-content">
          <div className="microphone-section">
            <button
              className={`mic-button ${isListening ? 'active' : ''} ${isLoading ? 'disabled' : ''}`}
              onClick={isListening ? stopListening : startListening}
              disabled={isLoading}
              title={isListening ? 'Stop recording' : 'Start recording'}
            >
              <span className="mic-icon">●</span>
              <span className="pulse" style={{ animationDelay: '0s' }}></span>
              <span className="pulse" style={{ animationDelay: '0.3s' }}></span>
              <span className="pulse" style={{ animationDelay: '0.6s' }}></span>
            </button>
            <p className="status-text">
              {isLoading ? 'Analyzing...' : isListening ? 'Listening...' : 'Click to speak'}
            </p>
          </div>

          {transcript && (
            <div className="transcript-preview">
              <p className="preview-label">Live transcript:</p>
              <p className="preview-text">{transcript}</p>
            </div>
          )}

          {transcript && (
            <div className="recorder-actions">
              <button
                className="btn-secondary"
                onClick={handleClear}
                disabled={isLoading}
              >
                Clear
              </button>
              <button
                className="btn-primary"
                onClick={() => onTranscriptionComplete(transcript)}
                disabled={isLoading}
              >
                Analyze
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SpeechRecorder;
