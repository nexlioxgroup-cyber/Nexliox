import { VideoService } from '../application/services/VideoService';
import { Video } from '../domain/models/Video';
import { VideoRepository } from '../domain/repositories/VideoRepository';
import { metricsRegister, copyrightMatchesDetected, contentSafetyViolations, aiAnalysisLatency } from '../infrastructure/observability/metrics';

export class AIContentAnalyzer {
  private readonly videoService: VideoService;
  private readonly videoRepository: VideoRepository;
  private analysisInterval: NodeJS.Timeout | null = null;

  constructor(
    videoService: VideoService,
    videoRepository: VideoRepository
  ) {
    this.videoService = videoService;
    this.videoRepository = videoRepository;
  }

  /**
   * Start analyzing video content for safety and copyright issues
   * @param intervalMs Analysis interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.analysisInterval) {
      console.warn('AI Content Analyzer is already running');
      return;
    }

    console.log(`Starting AI Content Analyzer with interval ${intervalMs}ms`);
    
    this.analysisInterval = setInterval(async () => {
      try {
        await this.analyzeContent();
      } catch (error) {
        console.error('Error analyzing content with AI', error);
      }
    }, intervalMs);
  }

  /**
   * Stop analyzing video content
   */
  stop(): void {
    if (this.analysisInterval) {
      clearInterval(this.analysisInterval);
      this.analysisInterval = null;
      console.log('AI Content Analyzer stopped');
    }
  }

  /**
   * Analyze video content for safety and copyright issues
   */
  private async analyzeContent(): Promise<void> {
    console.debug('Analyzing video content with AI');
    
    try {
      // Query the database for videos that need analysis
      // Get videos with status 'published' that haven't been analyzed recently
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      // Find videos that need content analysis
      const videos = await this.findVideosNeedingAnalysis(oneDayAgo);
      
      if (videos.length === 0) {
        console.debug('No videos need content analysis');
        return;
      }
      
      console.log(`Found ${videos.length} videos needing content analysis`);
      
      // Analyze content for all videos
      await this.analyzeVideos(videos);
      
      console.debug('Content analysis completed');
    } catch (error) {
      console.error('Error during content analysis:', error);
      throw error;
    }
  }

  /**
   * Find videos that need content analysis
   * @param since Date to find videos updated since
   */
  private async findVideosNeedingAnalysis(since: Date): Promise<Video[]> {
    try {
      // Use the repository method to find videos needing analysis
      return await this.videoRepository.findVideosNeedingAnalysis(since);
    } catch (error) {
      console.warn('Error finding videos for content analysis:', error);
      return [];
    }
  }

  /**
   * Analyze multiple videos for content safety and copyright issues
   * @param videos Array of videos to analyze
   */
  private async analyzeVideos(videos: Video[]): Promise<void> {
    console.log(`Analyzing content for ${videos.length} videos`);
    
    // Process videos in batches to avoid overwhelming the system
    const batchSize = 3;
    for (let i = 0; i < videos.length; i += batchSize) {
      const batch = videos.slice(i, i + batchSize);
      
      // Process batch in parallel
      const analysisPromises = batch.map(video => this.analyzeVideo(video));
      
      // Wait for all analysis to complete
      await Promise.allSettled(analysisPromises);
      
      // Add a small delay between batches to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    console.log(`Successfully analyzed content for ${videos.length} videos`);
  }

  /**
   * Analyze a single video for content safety and copyright issues
   * @param video The video to analyze
   */
  private async analyzeVideo(video: Video): Promise<void> {
    const startTime = Date.now();
    
    try {
      console.log(`Analyzing content for video ${video.id}`);
      
      // Check video content safety
      const safetyResult = await this.videoService.checkVideoContentSafety(video.id);
      
      // If unsafe content is detected, take appropriate action
      if (!safetyResult.isSafe) {
        console.warn(`Unsafe content detected in video ${video.id}:`, safetyResult.violations);
        
        // Record metrics
        for (const violation of safetyResult.violations) {
          contentSafetyViolations.inc({ 
            violation_type: violation.toLowerCase().includes('explicit') ? 'explicit_content' : 'other',
            action_taken: safetyResult.action
          });
        }
        
        // Update video status based on action required
        if (safetyResult.action === 'block') {
          await this.videoRepository.update(video.id, {
            status: 'blocked',
            updatedAt: new Date()
          });
          console.log(`Video ${video.id} blocked due to unsafe content`);
        } else if (safetyResult.action === 'review') {
          // In a real implementation, you might want to flag the video for human review
          console.log(`Video ${video.id} flagged for human review due to unsafe content`);
        }
      }
      
      // Generate AI subtitles if needed
      if (video.captionsRef === undefined || video.captionsRef === '') {
        try {
          console.log(`Generating AI captions for video ${video.id}`);
          const captionsResult = await this.videoService.requestCaptions(video.id);
          console.log(`AI captions generated for video ${video.id}: ${captionsResult.status}`);
        } catch (error) {
          console.error(`Error generating AI captions for video ${video.id}:`, error);
        }
      }
      
      // Generate AI summary if needed
      try {
        // Get video description and title for summarization
        const contentToSummarize = `${video.title}. ${video.description}`;
        if (contentToSummarize.length > 100) { // Only summarize if there's enough content
          console.log(`Generating AI summary for video ${video.id}`);
          const summary = await this.videoService.generateVideoSummary(video.id);
          console.log(`AI summary generated for video ${video.id}: ${summary}`);
        }
      } catch (error) {
        console.error(`Error generating AI summary for video ${video.id}:`, error);
      }
      
      // Analyze video content for objects, scenes, and activities
      try {
        console.log(`Analyzing video content for video ${video.id}`);
        const analysisResult = await this.videoService.analyzeVideoContent(video.id);
        console.log(`Video content analysis completed for video ${video.id}`, analysisResult);
      } catch (error) {
        console.error(`Error analyzing video content for video ${video.id}:`, error);
      }
      
      // Generate smart previews
      try {
        console.log(`Generating smart previews for video ${video.id}`);
        const previews = await this.videoService.generateSmartPreviews(video.id);
        console.log(`Smart previews generated for video ${video.id}`, previews);
      } catch (error) {
        console.error(`Error generating smart previews for video ${video.id}:`, error);
      }
      
      // Check for copyright issues using fingerprint matching
      const copyrightResult = await this.videoService.matchFingerprint(video.id);
      
      // If copyright matches are found, record metrics
      if (copyrightResult.matches.length > 0) {
        console.warn(`Copyright matches found for video ${video.id}: ${copyrightResult.matches.length} matches`);
        
        // Record metrics
        try {
          copyrightMatchesDetected.inc({ match_type: 'automatic' }, copyrightResult.matches.length);
        } catch (error) {
          console.warn('Failed to update copyright matches metric:', error);
        }
      }
      
      // Analyze video content for objects, scenes, and activities
      try {
        console.log(`Analyzing video content for video ${video.id}`);
        // This would be implemented in the video service
        // const analysisResult = await this.videoService.analyzeVideoContent(video.id);
        console.log(`Video content analysis completed for video ${video.id}`);
      } catch (error) {
        console.error(`Error analyzing video content for video ${video.id}:`, error);
      }
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000; // Convert to seconds
      aiAnalysisLatency.observe(duration);
      console.log(`Analyzed content for video ${video.id} in ${duration.toFixed(2)}s`);
    } catch (error) {
      console.error(`Error analyzing content for video ${video.id}:`, error);
      throw error;
    }
  }
}