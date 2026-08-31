import { useState } from 'react';
import { Link } from 'react-router-dom';
import { demoDocTypes } from '../../lib/docTypes';
import { generateDocument } from '../../lib/generateDocument';
import { checkDemoRateLimit } from '../../lib/demoRateLimit';

const DEMO_PREVIEW_CHAR_LIMIT = 500;

function DemoGenerator() {
  const [activeDoc, setActiveDoc] = useState(demoDocTypes[0]);
  const [promptText, setPromptText] = useState(demoDocTypes[0].prompt);
  const [generatedText, setGeneratedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);

  const selectDoc = (doc) => {
    setActiveDoc(doc);
    setPromptText(doc.prompt);
    setGeneratedText('');
    setError('');
    setShowSignupPrompt(false);
  };

  const runDemoGeneration = async () => {
    setError('');
    setShowSignupPrompt(false);

    // Client-side only, for immediate UX feedback -- the real backstop is
    // generate.js's own server-side per-IP limit. See lib/demoRateLimit.js.
    const rateLimit = checkDemoRateLimit();
    if (!rateLimit.allowed) {
      setError(`You've reached the demo limit for this hour. Try again in about ${rateLimit.minutesLeft} minute(s), or sign up for a free account — 20 generations/hour.`);
      setShowSignupPrompt(true);
      return;
    }

    setLoading(true);
    setGeneratedText('');

    try {
      const content = await generateDocument({
        prompt: promptText,
        documentType: activeDoc.title,
        // Renders the preview as it streams in rather than leaving it
        // blank for the full generation time -- see generate.js /
        // generateDocument.js for why this is streamed. Truncating on
        // every delta (not just the final content) is safe: once
        // fullSoFar crosses DEMO_PREVIEW_CHAR_LIMIT the truncated prefix
        // stops changing, so the display just naturally settles once the
        // preview cap is reached instead of visibly "untruncating."
        onDelta: (_delta, fullSoFar) => {
          const truncated =
            fullSoFar.length > DEMO_PREVIEW_CHAR_LIMIT ? `${fullSoFar.slice(0, DEMO_PREVIEW_CHAR_LIMIT).trim()}…` : fullSoFar;
          setGeneratedText(truncated);
        }
      });
      const truncated =
        content.length > DEMO_PREVIEW_CHAR_LIMIT ? `${content.slice(0, DEMO_PREVIEW_CHAR_LIMIT).trim()}…` : content;
      setGeneratedText(truncated);
      setShowSignupPrompt(true);
    } catch (err) {
      console.error('Demo generation failed', err);
      // The server enforces the same per-IP cap independently of the
      // client-side check above (see rateLimit.js) -- this catches the
      // case where that server-side limit trips even though the
      // localStorage-based check here didn't (e.g. multiple visitors
      // behind the same IP), so the message stays consistent either way.
      if (err.status === 429) {
        setError(
          err.serverMessage ||
            "You've reached the demo limit for this hour. Try again later, or sign up for a free account — 20 generations/hour."
        );
        setShowSignupPrompt(true);
        return;
      }
      setError('There was a problem generating the demo document. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="demo" className="demo-wrap">
      <div className="demo-card">
        <div className="demo-bar">
          <span className="demo-dot" />
          <span className="demo-dot" />
          <span className="demo-dot" />
        </div>
        <div className="demo-inner">
          <div className="demo-sidebar">
            <div className="demo-sidebar-label">Demo document types</div>
            {demoDocTypes.map((doc) => (
              <button
                key={doc.id}
                className={`doc-item ${doc.id === activeDoc.id ? 'active' : ''}`}
                onClick={() => selectDoc(doc)}
              >
                <span className="doc-icon">{doc.label}</span>
                <span>{doc.title}</span>
              </button>
            ))}
          </div>
          <div className="demo-main">
            <div className="demo-prompt-label">Describe your document</div>
            <textarea
              className="demo-prompt-box"
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              rows={5}
              style={{ width: '100%', fontFamily: 'inherit', fontSize: '0.95rem' }}
            />
            <button className="generate-btn" onClick={runDemoGeneration} disabled={loading}>
              {loading ? 'Generating…' : 'Generate document'}
            </button>

            {error && <p className="auth-error">{error}</p>}

            {generatedText && (
              <div className="demo-output">
                <h4 className="demo-output-title">Preview</h4>
                <p>{generatedText}</p>
                <p className="demo-watermark">
                  This is a demo preview — sign up to generate the full, downloadable document.
                </p>
              </div>
            )}

            {showSignupPrompt && (
              <div className="demo-signup-prompt">
                <p>
                  Like what you see? Create a free account to save up to 3 full-length documents a month (NDA and
                  Service Contract) — or upgrade for the full document library.
                </p>
                <Link to="/login" className="btn-primary">
                  Sign Up Free
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DemoGenerator;
