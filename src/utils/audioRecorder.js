class AudioRecorder {
    constructor() {
      this.mediaRecorder = null;
      this.audioChunks = [];
      this.stream = null;
    }
  
    async startRecording() {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
            sampleRate: 16000,
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true
          }
        });
        
        this.mediaRecorder = new MediaRecorder(this.stream, {
          mimeType: 'audio/webm;codecs=opus'
        });
        
        this.audioChunks = [];
        
        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this.audioChunks.push(event.data);
          }
        };
        
        this.mediaRecorder.start(1000); // Collect data every second
        
      } catch (error) {
        console.error('Error accessing microphone:', error);
        throw new Error('Microphone access denied or unavailable');
      }
    }
  
    async stopRecording() {
      return new Promise((resolve, reject) => {
        if (!this.mediaRecorder) {
          reject(new Error('No active recording'));
          return;
        }
  
        this.mediaRecorder.onstop = () => {
          const audioBlob = new Blob(this.audioChunks, { 
            type: 'audio/webm;codecs=opus' 
          });
          this.cleanup();
          resolve(audioBlob);
        };
  
        this.mediaRecorder.onerror = (event) => {
          this.cleanup();
          reject(new Error('Recording error: ' + event.error));
        };
  
        this.mediaRecorder.stop();
      });
    }
  
    cleanup() {
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      this.mediaRecorder = null;
      this.audioChunks = [];
    }
  
    getRecordingTime() {
      if (!this.mediaRecorder) return 0;
      return this.mediaRecorder.elapsedTime || 0;
    }
  }