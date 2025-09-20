class AudioGrammarPopup {
    constructor() {
      this.isRecording = false;
      this.audioRecorder = new AudioRecorder();
      this.geminiClient = new GeminiClient();
      this.grammarChecker = new GrammarChecker();
      this.storage = new Storage();
  
      this.initializeElements();
      this.setupEventListeners();
      this.loadSettings();
    }
  
    initializeElements() {
      this.recordBtn = document.getElementById('recordBtn');
      this.recordingStatus = document.getElementById('recordingStatus');
      this.transcript = document.getElementById('transcript');
      this.analyzeBtn = document.getElementById('analyzeBtn');
      this.copyBtn = document.getElementById('copyBtn');
      this.results = document.getElementById('results');
      this.corrections = document.getElementById('corrections');
      this.suggestions = document.getElementById('suggestions');
      this.autoAnalyze = document.getElementById('autoAnalyze');
    }
  
    setupEventListeners() {
      this.recordBtn.addEventListener('click', () => this.toggleRecording());
      this.analyzeBtn.addEventListener('click', () => this.analyzeGrammar());
      this.copyBtn.addEventListener('click', () => this.copyToClipboard());
      this.autoAnalyze.addEventListener('change', (e) => this.saveSettings());
    }
  
    async toggleRecording() {
      if (this.isRecording) {
        await this.stopRecording();
      } else {
        await this.startRecording();
      }
    }
  
    async startRecording() {
      try {
        this.isRecording = true;
        this.recordBtn.innerHTML = '<span class="icon">⏹️</span> Stop Recording';
        this.recordBtn.classList.add('recording');
        this.recordingStatus.classList.remove('hidden');
        
        await this.audioRecorder.startRecording();
      } catch (error) {
        console.error('Error starting recording:', error);
        this.showError('Failed to start recording. Please check microphone permissions.');
        this.resetRecordingState();
      }
    }
  
    async stopRecording() {
      try {
        this.recordBtn.disabled = true;
        this.recordingStatus.textContent = 'Processing audio...';
        
        const audioBlob = await this.audioRecorder.stopRecording();
        const transcript = await this.geminiClient.transcribeAudio(audioBlob);
        
        this.transcript.value = transcript;
        this.analyzeBtn.disabled = false;
        this.copyBtn.disabled = false;
        
        if (this.autoAnalyze.checked) {
          await this.analyzeGrammar();
        }
      } catch (error) {
        console.error('Error stopping recording:', error);
        this.showError('Failed to process audio. Please try again.');
      } finally {
        this.resetRecordingState();
      }
    }
  
    resetRecordingState() {
      this.isRecording = false;
      this.recordBtn.innerHTML = '<span class="icon">🎤</span> Start Recording';
      this.recordBtn.classList.remove('recording');
      this.recordingStatus.classList.add('hidden');
      this.recordBtn.disabled = false;
    }
  
    async analyzeGrammar() {
      try {
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.textContent = 'Analyzing...';
        
        const text = this.transcript.value;
        const results = await this.grammarChecker.analyzeText(text);
        
        this.displayResults(results);
      } catch (error) {
        console.error('Error analyzing grammar:', error);
        this.showError('Failed to analyze text. Please try again.');
      } finally {
        this.analyzeBtn.disabled = false;
        this.analyzeBtn.textContent = 'Analyze Grammar';
      }
    }
  
    displayResults(results) {
      this.results.classList.remove('hidden');
      
      // Display corrections
      this.corrections.innerHTML = results.corrections.length > 0 
        ? '<h4>Corrections</h4>' + results.corrections.map(corr => 
            `<div class="correction-item">
              <strong>Original:</strong> ${corr.original}<br>
              <strong>Corrected:</strong> ${corr.corrected}<br>
              <em>Reason:</em> ${corr.reason}
            </div>`
          ).join('')
        : '<p>No grammar corrections needed!</p>';
      
      // Display suggestions
      this.suggestions.innerHTML = results.suggestions.length > 0 
        ? '<h4>Writing Suggestions</h4>' + results.suggestions.map(sugg => 
            `<div class="suggestion-item">
              <strong>Suggestion:</strong> ${sugg.suggestion}<br>
              <em>Reason:</em> ${sugg.reason}
            </div>`
          ).join('')
        : '<p>No additional suggestions.</p>';
    }
  
    async copyToClipboard() {
      try {
        await navigator.clipboard.writeText(this.transcript.value);
        this.showTemporaryMessage('Copied to clipboard!', this.copyBtn);
      } catch (error) {
        console.error('Error copying to clipboard:', error);
        this.showError('Failed to copy to clipboard.');
      }
    }
  
    async loadSettings() {
      const settings = await this.storage.get('settings');
      this.autoAnalyze.checked = settings?.autoAnalyze || false;
    }
  
    async saveSettings() {
      await this.storage.set('settings', {
        autoAnalyze: this.autoAnalyze.checked
      });
    }
  
    showError(message) {
      const errorDiv = document.createElement('div');
      errorDiv.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: #ea4335;
        color: white;
        padding: 10px;
        border-radius: 5px;
        z-index: 1000;
      `;
      errorDiv.textContent = message;
      document.body.appendChild(errorDiv);
      
      setTimeout(() => errorDiv.remove(), 3000);
    }
  
    showTemporaryMessage(message, element) {
      const originalText = element.textContent;
      element.textContent = message;
      element.style.background = '#34a853';
      
      setTimeout(() => {
        element.textContent = originalText;
        element.style.background = '';
      }, 2000);
    }
  }
  
  // Initialize the popup when DOM is loaded
  document.addEventListener('DOMContentLoaded', () => {
    new AudioGrammarPopup();
  });