/**
 * Thumbnail Generation Processor
 * 
 * Generates thumbnails for various media types:
 * - Image resizing with smart cropping
 * - Video frame extraction
 * - Animated preview generation (GIF/WebP)
 * - Placeholder/blur hash generation
 */

import { Job } from 'bullmq';
import { ThumbnailGenerationJobData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Thumbnail output interface
interface ThumbnailOutput {
  width: number;
  height: number;
  format: 'webp' | 'jpeg' | 'png';
  url: string;
  size: number;
  blurHash?: string;
}

interface ThumbnailResult {
  success: boolean;
  thumbnails: ThumbnailOutput[];
  animatedPreview?: string;
  blurHash?: string;
  error?: string;
}

// Image processing service
class ImageProcessingService {
  private readonly outputBucket: string;
  private readonly cdnBaseUrl: string;

  constructor() {
    this.outputBucket = process.env.THUMBNAIL_OUTPUT_BUCKET || 'nexliox-thumbnails';
    this.cdnBaseUrl = process.env.CDN_BASE_URL || 'https://cdn.nexliox.com';
  }

  async generateThumbnails(
    sourceUrl: string,
    assetId: string,
    sizes: ThumbnailGenerationJobData['sizes'],
    isVideo: boolean,
    videoTimestamp?: number
  ): Promise<ThumbnailResult> {
    const thumbnails: ThumbnailOutput[] = [];
    let blurHash: string | undefined;

    try {
      // If video, extract frame first
      let imageSource = sourceUrl;
      if (isVideo) {
        imageSource = await this.extractVideoFrame(sourceUrl, videoTimestamp || 0);
      }

      // Generate blur hash from original/frame
      blurHash = await this.generateBlurHash(imageSource);

      // Generate each thumbnail size
      for (const size of sizes) {
        const thumbnail = await this.resizeImage(
          imageSource,
          assetId,
          size.width,
          size.height,
          size.format,
          size.quality
        );
        thumbnails.push(thumbnail);
      }

      // Generate animated preview for videos
      let animatedPreview: string | undefined;
      if (isVideo) {
        animatedPreview = await this.generateAnimatedPreview(sourceUrl, assetId);
      }

      return {
        success: true,
        thumbnails,
        animatedPreview,
        blurHash,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Thumbnail generation failed', { error: errorMessage });

      return {
        success: thumbnails.length > 0,
        thumbnails,
        blurHash,
        error: errorMessage,
      };
    }
  }

  private async extractVideoFrame(videoUrl: string, timestamp: number): Promise<string> {
    // In production, use FFmpeg to extract frame
    // ffmpeg -i video.mp4 -ss 00:00:05 -frames:v 1 frame.jpg

    logger.info(`Extracting video frame at ${timestamp}s from ${videoUrl}`);

    // For now, return a temporary frame URL
    // In production, this would upload to storage and return the URL
    return `${this.cdnBaseUrl}/temp/frame-${Date.now()}.jpg`;
  }

  private async resizeImage(
    sourceUrl: string,
    assetId: string,
    width: number,
    height: number,
    format: 'webp' | 'jpeg' | 'png',
    quality?: number
  ): Promise<ThumbnailOutput> {
    // In production, use Sharp or similar library:
    // const sharp = require('sharp');
    // await sharp(input)
    //   .resize(width, height, { fit: 'cover', position: 'attention' })
    //   .toFormat(format, { quality: quality || 80 })
    //   .toBuffer();

    const outputPath = `thumbnails/${assetId}/${width}x${height}.${format}`;
    const outputUrl = `${this.cdnBaseUrl}/${outputPath}`;

    // Simulate processing
    await this.simulateProcessing(50);

    // Estimate file size based on dimensions and quality
    const estimatedSize = this.estimateThumbnailSize(width, height, format, quality || 80);

    logger.info(`Generated ${width}x${height} ${format} thumbnail`, {
      assetId,
      outputUrl,
      size: estimatedSize,
    });

    return {
      width,
      height,
      format,
      url: outputUrl,
      size: estimatedSize,
    };
  }

  private async generateBlurHash(imageUrl: string): Promise<string> {
    // In production, use blurhash library:
    // import { encode } from 'blurhash';
    // const pixels = await getPixels(imageUrl);
    // return encode(pixels, width, height, 4, 3);

    // Return a sample blur hash
    return 'LKN]Rv%2Tw=w]~RBVZRi};RPxuwH';
  }

  private async generateAnimatedPreview(
    videoUrl: string,
    assetId: string
  ): Promise<string> {
    // Generate short animated preview (GIF or animated WebP)
    // Extract frames at intervals, combine into animation

    logger.info(`Generating animated preview for video`, { assetId });

    const outputPath = `previews/${assetId}/preview.webp`;
    const outputUrl = `${this.cdnBaseUrl}/${outputPath}`;

    // Simulate processing
    await this.simulateProcessing(200);

    return outputUrl;
  }

  private estimateThumbnailSize(
    width: number,
    height: number,
    format: string,
    quality: number
  ): number {
    // Rough estimation based on format and quality
    const pixels = width * height;
    const bpp: Record<string, number> = {
      webp: 0.5,
      jpeg: 1,
      png: 3,
    };

    return Math.round(pixels * (bpp[format] || 1) * (quality / 100));
  }

  private async simulateProcessing(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Repository for storing thumbnail metadata
interface ThumbnailRepository {
  saveThumbnails(
    assetId: string,
    thumbnails: ThumbnailOutput[],
    blurHash?: string
  ): Promise<void>;
  saveAnimatedPreview(assetId: string, previewUrl: string): Promise<void>;
  updateAssetStatus(assetId: string, status: string): Promise<void>;
}

class ThumbnailRepositoryImpl implements ThumbnailRepository {
  async saveThumbnails(
    assetId: string,
    thumbnails: ThumbnailOutput[],
    blurHash?: string
  ): Promise<void> {
    logger.info(`Saved ${thumbnails.length} thumbnails for asset ${assetId}`, {
      thumbnails,
      blurHash,
    });
  }

  async saveAnimatedPreview(assetId: string, previewUrl: string): Promise<void> {
    logger.info(`Saved animated preview for asset ${assetId}: ${previewUrl}`);
  }

  async updateAssetStatus(assetId: string, status: string): Promise<void> {
    logger.info(`Updated asset ${assetId} status to ${status}`);
  }
}

// Processor function
export async function processThumbnailGenerationJob(
  job: Job<ThumbnailGenerationJobData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { assetId, sourceUrl, sizes, userId, timestamp } = job.data;

  // Detect if source is video
  const isVideo = sourceUrl.match(/\.(mp4|webm|mov|avi|mkv)$/i) !== null;

  logger.info(`Processing thumbnail generation job for asset ${assetId}`, {
    sourceUrl,
    sizeCount: sizes.length,
    isVideo,
  });

  const imageService = new ImageProcessingService();
  const repository = new ThumbnailRepositoryImpl();

  try {
    await job.updateProgress(10);

    // Generate thumbnails
    const result = await imageService.generateThumbnails(
      sourceUrl,
      assetId,
      sizes,
      isVideo,
      timestamp
    );

    await job.updateProgress(80);

    if (!result.success && result.thumbnails.length === 0) {
      throw new Error(result.error || 'No thumbnails generated');
    }

    // Save thumbnails to database
    await repository.saveThumbnails(assetId, result.thumbnails, result.blurHash);

    // Save animated preview if generated
    if (result.animatedPreview) {
      await repository.saveAnimatedPreview(assetId, result.animatedPreview);
    }

    // Update asset status
    await repository.updateAssetStatus(assetId, 'thumbnails_ready');

    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info(`Thumbnail generation completed for asset ${assetId}`, {
      duration,
      thumbnailCount: result.thumbnails.length,
      hasAnimatedPreview: !!result.animatedPreview,
    });

    return {
      success: true,
      data: {
        assetId,
        thumbnails: result.thumbnails,
        animatedPreview: result.animatedPreview,
        blurHash: result.blurHash,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error(`Thumbnail generation failed for asset ${assetId}`, {
      error: errorMessage,
      duration,
    });

    await repository.updateAssetStatus(assetId, 'thumbnail_failed');

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processThumbnailGenerationJob;
