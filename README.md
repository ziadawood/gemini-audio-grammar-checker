# Gemini Audio Grammar Checker

A Chrome extension that converts audio to text using Google Gemini Flash 2.0 and provides AI-powered grammar checking and writing suggestions.

## Features

- 🎤 Audio recording and transcription using Google Gemini Flash 2.0
- ✍️ Grammar and spelling correction with AI analysis
- 💡 Writing improvement suggestions
- 📋 Copy to clipboard functionality
- ⌨️ Keyboard shortcuts support (Ctrl+Shift+S to start, Ctrl+Shift+E to stop)
- 🎯 Context menu integration for selected text analysis
- 🔧 Auto-analyze option for immediate grammar checking

## Prerequisites

- Chrome browser (version 88 or higher)
- Google Gemini API key (get one from [Google AI Studio](https://makersuite.google.com/app/apikey))

## Installation

1. Clone this repository:
```bash
git clone https://github.com/your-username/gemini-audio-grammar-checker.git
cd gemini-audio-grammar-checker
```

2. Install dependencies:
```bash
npm install
```

3. Load the extension in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the project folder

4. Configure your API key:
   - Click on the extension icon in your toolbar
   - Enter your Gemini API key when prompted
   - The key will be stored securely in Chrome's sync storage

## Usage

### Audio Recording
1. Click the extension icon to open the popup
2. Click "Start Recording" to begin audio capture
3. Speak into your microphone
4. Click "Stop Recording" to process the audio
5. The transcribed text will appear in the text area

### Grammar Analysis
1. After transcription, click "Analyze Grammar"
2. View corrections and suggestions in the results section
3. Enable "Auto-analyze after transcription" for automatic analysis

### Context Menu
1. Select any text on a webpage
2. Right-click and choose "Analyze with Gemini"
3. View analysis results in a popup overlay

### Keyboard Shortcuts
- `Ctrl+Shift+S` (Windows/Linux) or `Cmd+Shift+S` (Mac): Start recording
- `Ctrl+Shift+E` (Windows/Linux) or `Cmd+Shift+E` (Mac): Stop recording

## Development

### Building
```bash
npm run build
```

### Linting
```bash
npm run lint
```

### Testing
```bash
npm run test
```

### Packaging
```bash
npm run pack
```

## API Configuration

The extension uses Google Gemini Flash 2.0 model with the following configuration:
- Model: `gemini-2.0-flash`
- Base URL: `https://generativelanguage.googleapis.com/v1beta/models`
- Max output tokens: 8192
- Temperature: 0.1 (transcription), 0.3 (analysis)

## Permissions

This extension requires the following permissions:
- `activeTab`: To interact with the current webpage
- `storage`: To save settings and API key
- `scripting`: To inject content scripts
- `contextMenus`: To add right-click menu options
- `https://generativelanguage.googleapis.com/*`: To communicate with Gemini API

## Troubleshooting

### Microphone Issues
- Ensure microphone permissions are granted to Chrome
- Check if another application is using the microphone
- Try refreshing the extension or restarting Chrome

### API Errors
- Verify your API key is correct and active
- Check your API quota and billing status
- Ensure you have internet connectivity

### Transcription Issues
- Speak clearly and at a moderate pace
- Minimize background noise
- Ensure audio quality is good

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/your-username/gemini-audio-grammar-checker/issues) page
2. Create a new issue with detailed information
3. Include Chrome version, extension version, and error messages