import './FeedbackDisplay.css';

function FeedbackDisplay({ feedback }) {
  // Ensure score is a valid number between 1-10
  const score = Math.max(1, Math.min(10, Math.round(Number(feedback.score)) || 5));
  const scorePercentage = (score / 10) * 100;
  
  const getScoreColor = (score) => {
    if (score >= 8) return '#22c55e'; // green
    if (score >= 6) return '#eab308'; // yellow
    return '#dc2626'; // red
  };

  return (
    <div className="feedback-display">
      {/* Score Card */}
      <div className="feedback-card score-card">
        <h4>Overall Score</h4>
        <div className="score-container">
          <div className="score-circle" style={{ background: getScoreColor(score) }}>
            <span className="score-number">{score}</span>
            <span className="score-max">/10</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ 
                width: `${scorePercentage}%`,
                background: getScoreColor(score)
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Original vs Corrected */}
      <div className="feedback-row">
        <div className="feedback-card">
          <h4>Original Sentence</h4>
          <div className="text-box original-box">
            <p>"{feedback.original}"</p>
          </div>
        </div>

        <div className="feedback-card">
          <h4>Corrected Sentence</h4>
          <div className="text-box corrected-box">
            <p>"{feedback.corrected}"</p>
          </div>
        </div>
      </div>

      {/* Main Feedback Sections */}
      <div className="feedback-grid">
        <div className="feedback-card">
          <div className="card-header">
            <h4>Positives</h4>
          </div>
          <p className="feedback-text">{feedback.positives}</p>
        </div>

        <div className="feedback-card">
          <div className="card-header">
            <h4>Clarity</h4>
          </div>
          <p className="feedback-text">{feedback.clarity_feedback}</p>
        </div>

        <div className="feedback-card">
          <div className="card-header">
            <h4>Grammar</h4>
          </div>
          <p className="feedback-text">{feedback.grammar_feedback}</p>
        </div>

        <div className="feedback-card">
          <div className="card-header">
            <h4>Fluency</h4>
          </div>
          <p className="feedback-text">{feedback.fluency_feedback}</p>
        </div>

        <div className="feedback-card">
          <div className="card-header">
            <h4>Vocabulary</h4>
          </div>
          <p className="feedback-text">{feedback.vocabulary_suggestions}</p>
        </div>

        <div className="feedback-card">
          <div className="card-header">
            <h4>Pronunciation</h4>
          </div>
          <p className="feedback-text">{feedback.pronunciation_notes}</p>
        </div>
      </div>

      {/* Tips */}
      <div className="tips-section">
        <h4>Tips to Improve</h4>
        <ul className="tips-list">
          <li>Practice enunciating each word clearly</li>
          <li>Pay attention to sentence rhythm and intonation</li>
          <li>Record yourself and compare with native speakers</li>
          <li>Focus on the areas marked for improvement above</li>
        </ul>
      </div>
    </div>
  );
}

export default FeedbackDisplay;
