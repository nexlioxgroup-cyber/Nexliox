import axios from 'axios';

export class AIGatewayClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Moderate content using the AI Gateway
   * @param content The content to moderate
   * @returns Moderation result with score, labels, and confidence
   */
  async moderateContent(content: string): Promise<{ score: number; labels: string[]; confidence: number }> {
    try {
      const response = await axios.post<{ score: number; labels: string[]; confidence: number }>(
        `${this.baseUrl}/moderate/content`,
        { content },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error moderating content', error);
      throw error;
    }
  }

  /**
   * Generate embeddings for content using the AI Gateway
   * @param content The content to generate embeddings for
   * @returns Embeddings reference and metadata
   */
  async generateEmbeddings(content: string): Promise<{ vectorRef: string; vectorMeta: any }> {
    try {
      const response = await axios.post<{ vectorRef: string; vectorMeta: any }>(
        `${this.baseUrl}/embeddings`,
        { content },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error generating embeddings', error);
      throw error;
    }
  }

  /**
   * Generate captions for media using the AI Gateway
   * @param mediaRef Reference to the media file
   * @param language Language for captions (default: 'en')
   * @returns Captions and transcripts
   */
  async generateCaptions(mediaRef: string, language: string = 'en'): Promise<{ captions: string; transcripts: string; language: string }> {
    try {
      const response = await axios.post<{ captions: string; transcripts: string; language: string }>(
        `${this.baseUrl}/captions`,
        { mediaRef, language },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // Longer timeout for caption generation
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error generating captions', error);
      throw error;
    }
  }

  /**
   * Summarize content using the AI Gateway
   * @param content The content to summarize
   * @returns Summary of the content
   */
  async summarizeContent(content: string): Promise<string> {
    try {
      const response = await axios.post<{ summary: string }>(
        `${this.baseUrl}/summarize`,
        { content },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      
      return response.data.summary;
    } catch (error) {
      console.error('Error summarizing content', error);
      throw error;
    }
  }

  /**
   * Match fingerprint using the AI Gateway
   * @param fingerprintData The fingerprint data to match
   * @returns Match results
   */
  async matchFingerprint(fingerprintData: any): Promise<{ matches: any[] }> {
    try {
      const response = await axios.post<{ matches: any[] }>(
        `${this.baseUrl}/fingerprint/match`,
        { fingerprintData },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error matching fingerprint', error);
      throw error;
    }
  }

  /**
   * Analyze video content using the AI Gateway
   * @param mediaRef Reference to the media file
   * @returns Content analysis results including objects, scenes, and activities
   */
  async analyzeVideoContent(mediaRef: string): Promise<{ 
    objects: Array<{ name: string; confidence: number; boundingBox: any }>;
    scenes: Array<{ description: string; timestamp: number }>;
    activities: Array<{ name: string; confidence: number; timestamp: number }>;
    explicitContent: Array<{ label: string; confidence: number; timestamp: number }>;
  }> {
    try {
      const response = await axios.post<{ 
        objects: Array<{ name: string; confidence: number; boundingBox: any }>;
        scenes: Array<{ description: string; timestamp: number }>;
        activities: Array<{ name: string; confidence: number; timestamp: number }>;
        explicitContent: Array<{ label: string; confidence: number; timestamp: number }>;
      }>(
        `${this.baseUrl}/analyze/video`,
        { mediaRef },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 30000 // Longer timeout for video analysis
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error analyzing video content', error);
      throw error;
    }
  }

  /**
   * Generate smart previews for video content
   * @param mediaRef Reference to the media file
   * @param duration Duration of the video in seconds
   * @returns Smart preview timestamps and descriptions
   */
  async generateSmartPreviews(mediaRef: string, duration: number): Promise<Array<{ 
    start: number; 
    end: number; 
    description: string; 
    confidence: number 
  }>> {
    try {
      const response = await axios.post<{ previews: Array<{ 
        start: number; 
        end: number; 
        description: string; 
        confidence: number 
      }> }>(
        `${this.baseUrl}/previews/smart`,
        { mediaRef, duration },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      return response.data.previews;
    } catch (error) {
      console.error('Error generating smart previews', error);
      throw error;
    }
  }
}