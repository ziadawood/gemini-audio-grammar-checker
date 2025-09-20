class GeminiClient {
    constructor() {
      this.apiKey = null;
      this.baseUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
      this.modelName = 'gemini-2.0-flash';
    }
  
    async initialize() {
      if (!this.apiKey) {
        this.apiKey = await this.getApiKey();
      }
      return this.apiKey;
    }
  
    async getApiKey() {
      // In a real implementation, you'd get this from Chrome storage
      // For now, you'll need to set this manually
      const stored = await chrome.storage.sync.get(['geminiApiKey']);
      return stored.geminiApiKey || prompt('Please enter your Gemini API key:');
    }
  
    async transcribeAudio(audioBlob) {
      await this.initialize();
      
      try {
        // Convert audio blob to base64
        const base64Audio = await this.blobToBase64(audioBlob);
        
        const response = await fetch(
          `${this.baseUrl}/${this.modelName}:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: "Transcribe this audio to text. Return only the transcribed text without any additional commentary."
                }, {
                  inline_data: {
                    mimeType: 'audio/webm',
                    data: base64Audio.split(',')[1] // Remove data:audio/webm;base64, prefix
                  }
                }]
              }],
              generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 8192, // Flash 2.0 supports up to 8192 output tokens
              }
            })
          }
        );
  
        if (!response.ok) {
          throw new Error(`API error: ${response.status} ${await response.text()}`);
        }
  
        const data = await response.json();
        return this.extractTranscript(data);
        
      } catch (error) {
        console.error('Transcription error:', error);
        throw new Error('Failed to transcribe audio: ' + error.message);
      }
    }
  
    async analyzeTextWithGemini(text, prompt) {
      await this.initialize();
      
      try {
        const response = await fetch(
          `${this.baseUrl}/${this.modelName}:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `${prompt}\n\nText to analyze: "${text}"`
                }]
              }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 8192, // Flash 2.0 supports up to 8192 output tokens
              }
            })
          }
        );
  
        if (!response.ok) {
          throw new Error(`API error: ${response.status} ${await response.text()}`);
        }
  
        const data = await response.json();
        return this.extractResponse(data);
        
      } catch (error) {
        console.error('Gemini analysis error:', error);
        throw new Error('Failed to analyze text: ' + error.message);
      }
    }
  
    extractTranscript(data) {
      try {
        const text = data.candidates[0]?.content?.parts[0]?.text;
        if (!text) {
          throw new Error('No transcription found in response');
        }
        return text.trim();
      } catch (error) {
        throw new Error('Failed to parse transcription response: ' + error.message);
      }
    }
  
    extractResponse(data) {
      try {
        const text = data.candidates[0]?.content?.parts[0]?.text;
        if (!text) {
          throw new Error('No response found');
        }
        return text.trim();
      } catch (error) {
        throw new Error('Failed to parse response: ' + error.message);
      }
    }
  
    async blobToBase64(blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    }
  }