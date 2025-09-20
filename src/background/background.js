// Background service worker for handling commands and context menus
class BackgroundHandler {
    constructor() {
      this.initialize();
    }
  
    initialize() {
      this.setupCommands();
      this.setupContextMenus();
      this.setupMessageHandlers();
    }
  
    setupCommands() {
      chrome.commands.onCommand.addListener((command) => {
        switch (command) {
          case 'start-recording':
            this.startRecordingFromCommand();
            break;
          case 'stop-recording':
            this.stopRecordingFromCommand();
            break;
        }
      });
    }
  
    setupContextMenus() {
      chrome.contextMenus.create({
        id: 'analyze-text',
        title: 'Analyze with Gemini',
        contexts: ['selection']
      });
  
      chrome.contextMenus.onClicked.addListener((info, tab) => {
        if (info.menuItemId === 'analyze-text' && info.selectionText) {
          this.analyzeSelectedText(info.selectionText, tab);
        }
      });
    }
  
    setupMessageHandlers() {
      chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        switch (request.type) {
          case 'transcribe-audio':
            this.handleAudioTranscription(request.data, sendResponse);
            return true; // Indicates async response
          case 'analyze-text':
            this.handleTextAnalysis(request.data, sendResponse);
            return true;
        }
      });
    }
  
    async startRecordingFromCommand() {
      // This would trigger recording from the background
      // In a real implementation, you'd communicate with the content script
      console.log('Recording started from command');
    }
  
    async stopRecordingFromCommand() {
      console.log('Recording stopped from command');
    }
  
    async analyzeSelectedText(text, tab) {
      try {
        const grammarChecker = new GrammarChecker();
        const results = await grammarChecker.analyzeText(text);
        
        chrome.tabs.sendMessage(tab.id, {
          type: 'show-analysis-results',
          data: results
        });
      } catch (error) {
        console.error('Error analyzing selected text:', error);
      }
    }
  
    async handleAudioTranscription(audioBlob, sendResponse) {
      try {
        const geminiClient = new GeminiClient();
        const transcript = await geminiClient.transcribeAudio(audioBlob);
        sendResponse({ success: true, transcript });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    }
  
    async handleTextAnalysis(text, sendResponse) {
      try {
        const grammarChecker = new GrammarChecker();
        const results = await grammarChecker.analyzeText(text);
        sendResponse({ success: true, results });
      } catch (error) {
        sendResponse({ success: false, error: error.message });
      }
    }
  }
  
  // Initialize background handler
  new BackgroundHandler();