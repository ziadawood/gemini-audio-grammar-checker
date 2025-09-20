class GrammarChecker {
    constructor() {
      this.geminiClient = new GeminiClient();
    }
  
    async analyzeText(text) {
      if (!text || text.trim().length === 0) {
        throw new Error('No text to analyze');
      }
  
      const grammarPrompt = `Please analyze the following text for grammar, spelling, and punctuation errors. 
      Provide a JSON response with exactly this structure:
      {
        "corrections": [
          {
            "original": "the incorrect text",
            "corrected": "the corrected version",
            "reason": "brief explanation of the error"
          }
        ],
        "suggestions": [
          {
            "suggestion": "suggestion for improvement",
            "reason": "why this improves the writing"
          }
        ]
      }
      
      Only return valid JSON, no additional text.`;
  
      const writingPrompt = `Please provide writing improvement suggestions for the following text.
      Focus on clarity, conciseness, style, and overall effectiveness.
      Provide a JSON response with exactly this structure:
      {
        "suggestions": [
          {
            "suggestion": "specific suggestion",
            "reason": "explanation of the improvement"
          }
        ]
      }
      
      Only return valid JSON, no additional text.`;
  
      try {
        const [grammarResult, writingResult] = await Promise.all([
          this.geminiClient.analyzeTextWithGemini(text, grammarPrompt),
          this.geminiClient.analyzeTextWithGemini(text, writingPrompt)
        ]);
  
        const grammarData = this.parseJsonResponse(grammarResult);
        const writingData = this.parseJsonResponse(writingResult);
  
        return {
          corrections: grammarData.corrections || [],
          suggestions: [
            ...(grammarData.suggestions || []),
            ...(writingData.suggestions || [])
          ]
        };
  
      } catch (error) {
        console.error('Grammar check error:', error);
        // Fallback to simple analysis
        return await this.fallbackAnalysis(text);
      }
    }
  
    parseJsonResponse(response) {
      try {
        // Extract JSON from response (in case there's additional text)
        const jsonMatch = response.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
        return JSON.parse(response);
      } catch (error) {
        console.error('Failed to parse JSON response:', error);
        return { corrections: [], suggestions: [] };
      }
    }
  
    async fallbackAnalysis(text) {
      // Simple fallback analysis for when Gemini fails
      const simplePrompt = `Please analyze this text for errors and provide suggestions.
      Format: List corrections with "Correction:" and suggestions with "Suggestion:"`;
      
      const result = await this.geminiClient.analyzeTextWithGemini(text, simplePrompt);
      
      return {
        corrections: this.extractItems(result, 'Correction:'),
        suggestions: this.extractItems(result, 'Suggestion:')
      };
    }
  
    extractItems(text, prefix) {
      const lines = text.split('\n');
      return lines
        .filter(line => line.trim().startsWith(prefix))
        .map(line => ({
          suggestion: line.replace(prefix, '').trim(),
          reason: 'AI-generated suggestion'
        }));
    }
  }