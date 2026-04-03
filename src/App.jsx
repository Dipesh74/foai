import React, { useState } from 'react';
import './App.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState(null);

  // Fetch token from Vite environment variables
  const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await fetch(
        "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
        {
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (!response.ok) {
        let serverError = "Failed to generate image. Please check your API token.";
        try {
          const errData = await response.json();
          if (errData.error) serverError = errData.error;
        } catch (e) {} // Fallback to generic message if parsing fails
        throw new Error(serverError);
      }

      const blob = await response.blob();
      const generatedUrl = URL.createObjectURL(blob);
      setImageUrl(generatedUrl);
    } catch (err) {
      console.error("API Error:", err);
      setError(err.message || "An error occurred during generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <div className="generator-card">
        <header className="header">
          <div className="icon-wrapper">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="sparkle-icon">
              <path fillRule="evenodd" d="M9.315 7.584C12.195 3.903 16.035 3 16.035 3a2.893 2.893 0 01-1.328 1.488c-1.848.971-2.903 3.125-3.149 5.253A4.542 4.542 0 019 13.064c-1.879.79-3.411 2.327-4.204 4.214-.241 2.102-1.288 4.238-3.116 5.197a2.893 2.893 0 01-1.328-1.487c0 0 .84-3.832 4.502-6.697A113.3 113.3 0 019.315 7.584z" clipRule="evenodd" />
            </svg>
          </div>
          <h1 className="title">Vision AI</h1>
          <p className="subtitle">Transform your imagination into stunning visual reality</p>
        </header>
        
        <div className="input-group">
          <div className="input-wrapper">
             <input 
              type="text" 
              className="prompt-input"
              placeholder="e.g. A futuristic city at sunset with flying cars..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !isGenerating && handleGenerate()}
              autoFocus
            />
            {prompt && (
              <button className="clear-btn" onClick={() => setPrompt('')} aria-label="Clear prompt">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </div>
          <button 
            className={`generate-btn ${isGenerating ? 'generating' : ''}`}
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <>
                <svg className="spin-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating
              </>
            ) : (
              'Generate'
            )}
          </button>
        </div>

        {error && (
          <div className="error-banner">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <div className={`image-display-section ${(!imageUrl && !isGenerating) ? 'empty' : ''}`}>
          {isGenerating ? (
            <div className="loading-state">
              <div className="skeleton-image">
                <div className="scanner"></div>
              </div>
            </div>
          ) : imageUrl ? (
            <div className="image-container">
              <img src={imageUrl} alt="Generated AI artwork" className="generated-image" />
              <div className="image-overlay">
                <a href={imageUrl} download="vision-ai-art.png" className="download-btn">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Download
                </a>
              </div>
            </div>
          ) : (
            <div className="empty-state">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor" className="placeholder-icon">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
               </svg>
              <p>Your masterpiece will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
