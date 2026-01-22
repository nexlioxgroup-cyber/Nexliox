import OpenAI from 'openai';
import { logger } from '@bootstrap/logger';
import { incrementBusinessOperationCount, recordBusinessOperationDuration } from '@observability/metrics';

export class AIService {
  private openai: OpenAI | null;
  private model: string;
  
  constructor() {
    // Get API key from environment variables
    const apiKey = process.env.OPENAI_API_KEY;
    
    // Initialize OpenAI client if API key is provided
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
      logger.info('OpenAI client initialized successfully');
    } else {
      this.openai = null;
      logger.warn('OpenAI API key not found, AI features will use mock implementations');
    }
    
    // Model to use for AI completions
    this.model = process.env.AI_MODEL || 'gpt-3.5-turbo';
  }
  
  /**
   * Generate a summary for a question using AI
   * @param questionTitle The title of the question
   * @param questionBody The body of the question
   * @returns A generated summary
   */
  async generateQuestionSummary(questionTitle: string, questionBody: string): Promise<string> {
    const startTime = Date.now();
    
    try {
      // If OpenAI is not configured, fall back to mock implementation
      if (!this.openai) {
        incrementBusinessOperationCount('ai.summary.mock');
        const result = this.generateMockSummary(`${questionTitle}\n\n${questionBody}`);
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('ai.summary');
        recordBusinessOperationDuration('ai.summary', duration);
        return result;
      }
      
      const prompt = `Please provide a concise summary of the following question:
      
Title: ${questionTitle}

Body: ${questionBody}

Summary:`;

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 150,
        temperature: 0.3,
      });
      
      const summary = response.choices[0]?.message?.content?.trim() || 
                     'Unable to generate summary at this time.';
      
      logger.info({ questionTitle, summary }, 'Generated question summary with OpenAI');
      
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.summary');
      recordBusinessOperationDuration('ai.summary', duration);
      
      return summary;
    } catch (error) {
      logger.error({ error, questionTitle }, 'Failed to generate question summary with OpenAI, falling back to mock');
      // Fall back to mock implementation
      incrementBusinessOperationCount('ai.summary.error');
      const result = this.generateMockSummary(`${questionTitle}\n\n${questionBody}`);
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.summary');
      recordBusinessOperationDuration('ai.summary', duration);
      return result;
    }
  }
  
  /**
   * Generate a suggested answer for a question using AI
   * @param questionTitle The title of the question
   * @param questionBody The body of the question
   * @returns A generated suggested answer
   */
  async generateSuggestedAnswer(questionTitle: string, questionBody: string): Promise<string> {
    const startTime = Date.now();
    
    try {
      // If OpenAI is not configured, fall back to mock implementation
      if (!this.openai) {
        incrementBusinessOperationCount('ai.suggestedAnswer.mock');
        const result = this.generateMockSuggestedAnswer(`${questionTitle}\n\n${questionBody}`);
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('ai.suggestedAnswer');
        recordBusinessOperationDuration('ai.suggestedAnswer', duration);
        return result;
      }
      
      const prompt = `Please provide a helpful answer to the following question:
      
Title: ${questionTitle}

Body: ${questionBody}

Answer:`;

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
        temperature: 0.5,
      });
      
      const suggestedAnswer = response.choices[0]?.message?.content?.trim() || 
                             'Unable to generate suggested answer at this time.';
      
      logger.info({ questionTitle, suggestedAnswerLength: suggestedAnswer.length }, 'Generated suggested answer with OpenAI');
      
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.suggestedAnswer');
      recordBusinessOperationDuration('ai.suggestedAnswer', duration);
      
      return suggestedAnswer;
    } catch (error) {
      logger.error({ error, questionTitle }, 'Failed to generate suggested answer with OpenAI, falling back to mock');
      // Fall back to mock implementation
      incrementBusinessOperationCount('ai.suggestedAnswer.error');
      const result = this.generateMockSuggestedAnswer(`${questionTitle}\n\n${questionBody}`);
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.suggestedAnswer');
      recordBusinessOperationDuration('ai.suggestedAnswer', duration);
      return result;
    }
  }
  
  /**
   * Extract key topics from a question using AI
   * @param questionTitle The title of the question
   * @param questionBody The body of the question
   * @returns An array of extracted topics
   */
  async extractTopics(questionTitle: string, questionBody: string): Promise<string[]> {
    const startTime = Date.now();
    
    try {
      // If OpenAI is not configured, fall back to mock implementation
      if (!this.openai) {
        incrementBusinessOperationCount('ai.extractTopics.mock');
        const result = this.generateMockTopics(`${questionTitle}\n\n${questionBody}`);
        const duration = (Date.now() - startTime) / 1000;
        incrementBusinessOperationCount('ai.extractTopics');
        recordBusinessOperationDuration('ai.extractTopics', duration);
        return result;
      }
      
      const prompt = `Please extract 3-5 key topics from the following question. Return only the topics as a comma-separated list:
      
Title: ${questionTitle}

Body: ${questionBody}

Topics:`;

      const response = await this.openai.chat.completions.create({
        model: this.model,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 100,
        temperature: 0.3,
      });
      
      const topicsString = response.choices[0]?.message?.content?.trim() || 'general';
      const topics = topicsString.split(',').map(topic => topic.trim()).filter(topic => topic.length > 0);
      
      logger.info({ questionTitle, topics }, 'Extracted topics with OpenAI');
      
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.extractTopics');
      recordBusinessOperationDuration('ai.extractTopics', duration);
      
      return topics.length > 0 ? topics : ['general'];
    } catch (error) {
      logger.error({ error, questionTitle }, 'Failed to extract topics with OpenAI, falling back to mock');
      // Fall back to mock implementation
      incrementBusinessOperationCount('ai.extractTopics.error');
      const result = this.generateMockTopics(`${questionTitle}\n\n${questionBody}`);
      const duration = (Date.now() - startTime) / 1000;
      incrementBusinessOperationCount('ai.extractTopics');
      recordBusinessOperationDuration('ai.extractTopics', duration);
      return result;
    }
  }
  
  // Generate a mock summary based on the content (fallback implementation)
  private generateMockSummary(fullText: string): string {
    // Simple heuristic to create a summary
    const sentences = fullText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    if (sentences.length === 0) {
      return "This is a brief summary of the question.";
    }
    
    // Take the first sentence as the main point
    const mainPoint = sentences[0].trim();
    
    // Add some context based on the length
    if (fullText.length > 200) {
      return `${mainPoint} This question discusses several important aspects that need to be addressed.`;
    } else {
      return `${mainPoint} This is a concise question that needs clarification.`;
    }
  }
  
  // Generate a mock suggested answer based on the content (fallback implementation)
  private generateMockSuggestedAnswer(fullText: string): string {
    // Simple heuristic to create a suggested answer
    const wordCount = fullText.split(/\s+/).length;
    
    if (wordCount < 10) {
      return "This question is quite brief. Could you please provide more details about what you're looking for?";
    }
    
    if (fullText.toLowerCase().includes('error') || fullText.toLowerCase().includes('problem')) {
      return "Based on your description, this appears to be a technical issue. I recommend checking the following:\n\n1. Verify all configurations are correct\n2. Check system logs for error messages\n3. Ensure all dependencies are properly installed\n4. Review recent changes that might have caused this issue\n\nIf the problem persists, please provide additional details about your environment and the specific error messages you're seeing.";
    }
    
    if (fullText.toLowerCase().includes('how to') || fullText.toLowerCase().includes('how do')) {
      return "Here's a general approach to address your question:\n\n1. First, understand the requirements and constraints\n2. Research existing solutions or documentation\n3. Implement a solution following best practices\n4. Test thoroughly to ensure it works as expected\n5. Document your approach for future reference\n\nFor more specific guidance, please provide additional context about your use case.";
    }
    
    return "Thank you for your question. To provide the most helpful response, I recommend:\n\n1. Breaking down complex problems into smaller parts\n2. Providing specific examples or error messages\n3. Sharing what you've already tried\n4. Clarifying your expected outcome\n\nWith these details, I can offer more targeted assistance.";
  }
  
  // Generate mock topics based on the content (fallback implementation)
  private generateMockTopics(fullText: string): string[] {
    const topics: string[] = [];
    
    // Simple keyword-based topic extraction
    const keywords = [
      { pattern: /\b(database|sql|postgres|mysql|mongodb)\b/i, topic: 'database' },
      { pattern: /\b(api|rest|graphql|endpoint)\b/i, topic: 'api' },
      { pattern: /\b(security|auth|authentication|authorization)\b/i, topic: 'security' },
      { pattern: /\b(performance|optimization|speed)\b/i, topic: 'performance' },
      { pattern: /\b(frontend|react|vue|angular|javascript)\b/i, topic: 'frontend' },
      { pattern: /\b(backend|node|express|python|java)\b/i, topic: 'backend' },
      { pattern: /\b(cloud|aws|azure|gcp|docker|kubernetes)\b/i, topic: 'cloud' },
      { pattern: /\b(testing|unit test|integration test)\b/i, topic: 'testing' },
      { pattern: /\b(devops|ci\/cd|deployment)\b/i, topic: 'devops' },
      { pattern: /\b(mobile|android|ios|flutter|react native)\b/i, topic: 'mobile' }
    ];
    
    for (const { pattern, topic } of keywords) {
      if (pattern.test(fullText) && !topics.includes(topic)) {
        topics.push(topic);
      }
    }
    
    // If no specific topics found, add a general one
    if (topics.length === 0) {
      topics.push('general');
    }
    
    return topics;
  }
}