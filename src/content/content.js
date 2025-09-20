// Content script for interacting with web pages
class ContentScript {
    constructor() {
      this.initialize();
    }
  
    initialize() {
      this.setupMessageListeners();
      this.injectStyles();
    }
  
    setupMessageListeners() {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        switch (request.type) {
          case 'show-analysis-results':
            this.showAnalysisResults(request.data);
            break;
        }
      });
    }
  
    injectStyles() {
      const style = document.createElement('style');
      style.textContent = `
        .gemini-analysis-popup {
          position: fixed;
          top: 20px;
          right: 20px;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 15px;
          max-width: 400px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 10000;
          font-family: -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        .gemini-analysis-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }
        
        .gemini-analysis-close {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: #666;
        }
        
        .gemini-correction {
          background: #fff8e1;
          padding: 8px;
          margin: 5px 0;
          border-left: 3px solid #ffc107;
        }
        
        .gemini-suggestion {
          background: #e8f5e8;
          padding: 8px;
          margin: 5px 0;
          border-left: 3px solid #4caf50;
        }
      `;
      document.head.appendChild(style);
    }
  
    showAnalysisResults(results) {
      // Remove existing popup if any
      const existingPopup = document.querySelector('.gemini-analysis-popup');
      if (existingPopup) {
        existingPopup.remove();
      }
  
      const popup = document.createElement('div');
      popup.className = 'gemini-analysis-popup';
      
      let html = `
        <div class="gemini-analysis-header">
          <h3 style="margin: 0; color: #1a73e8;">Gemini Analysis</h3>
          <button class="gemini-analysis-close">×</button>
        </div>
      `;
  
      if (results.corrections && results.corrections.length > 0) {
        html += '<h4>Corrections</h4>';
        results.corrections.forEach(corr => {
          html += `
            <div class="gemini-correction">
              <strong>Fix:</strong> ${corr.original} → ${corr.corrected}<br>
              <em>${corr.reason}</em>
            </div>
          `;
        });
      }
  
      if (results.suggestions && results.suggestions.length > 0) {
        html += '<h4>Suggestions</h4>';
        results.suggestions.forEach(sugg => {
          html += `
            <div class="gemini-suggestion">
              <strong>Suggestion:</strong> ${sugg.suggestion}<br>
              <em>${sugg.reason}</em>
            </div>
          `;
        });
      }
  
      popup.innerHTML = html;
      
      // Add close button functionality
      popup.querySelector('.gemini-analysis-close').addEventListener('click', () => {
        popup.remove();
      });
      
      // Auto-remove after 30 seconds
      setTimeout(() => {
        if (document.body.contains(popup)) {
          popup.remove();
        }
      }, 30000);
  
      document.body.appendChild(popup);
    }
  }
  
  // Initialize content script
  new ContentScript();