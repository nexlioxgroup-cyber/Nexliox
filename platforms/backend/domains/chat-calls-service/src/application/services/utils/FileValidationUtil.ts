/**
 * Utility for validating file types and sizes for security purposes
 */

// Allowed file types by category
const ALLOWED_FILE_TYPES = {
  images: [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml'
  ],
  videos: [
    'video/mp4',
    'video/webm',
    'video/ogg',
    'video/quicktime'
  ],
  audio: [
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/aac'
  ],
  documents: [
    'text/plain',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
};

// Combine all allowed types
const ALL_ALLOWED_TYPES = [
  ...ALLOWED_FILE_TYPES.images,
  ...ALLOWED_FILE_TYPES.videos,
  ...ALLOWED_FILE_TYPES.audio,
  ...ALLOWED_FILE_TYPES.documents
];

// Maximum file sizes (in bytes)
const MAX_FILE_SIZES = {
  image: 10 * 1024 * 1024, // 10MB
  video: 100 * 1024 * 1024, // 100MB
  audio: 50 * 1024 * 1024,  // 50MB
  document: 25 * 1024 * 1024, // 25MB
  default: 10 * 1024 * 1024  // 10MB
};

export class FileValidationUtil {
  /**
   * Validate file type against allowed types
   * @param mimeType MIME type of the file
   * @returns boolean indicating if the file type is allowed
   */
  static isValidFileType(mimeType: string): boolean {
    return ALL_ALLOWED_TYPES.includes(mimeType.toLowerCase());
  }

  /**
   * Get maximum file size for a given file type
   * @param fileType Type of file (image, video, audio, document)
   * @returns Maximum file size in bytes
   */
  static getMaxFileSize(fileType: string): number {
    return MAX_FILE_SIZES[fileType as keyof typeof MAX_FILE_SIZES] || MAX_FILE_SIZES.default;
  }

  /**
   * Validate file size against maximum allowed size
   * @param fileSize Size of the file in bytes
   * @param fileType Type of file (image, video, audio, document)
   * @returns boolean indicating if the file size is within limits
   */
  static isValidFileSize(fileSize: number, fileType: string): boolean {
    const maxSize = this.getMaxFileSize(fileType);
    return fileSize <= maxSize;
  }

  /**
   * Get file type category from MIME type
   * @param mimeType MIME type of the file
   * @returns File type category (image, video, audio, document)
   */
  static getFileTypeCategory(mimeType: string): string {
    const lowerMimeType = mimeType.toLowerCase();
    
    if (ALLOWED_FILE_TYPES.images.includes(lowerMimeType)) {
      return 'image';
    } else if (ALLOWED_FILE_TYPES.videos.includes(lowerMimeType)) {
      return 'video';
    } else if (ALLOWED_FILE_TYPES.audio.includes(lowerMimeType)) {
      return 'audio';
    } else if (ALLOWED_FILE_TYPES.documents.includes(lowerMimeType)) {
      return 'document';
    }
    
    return 'default';
  }

  /**
   * Comprehensive file validation
   * @param mimeType MIME type of the file
   * @param fileSize Size of the file in bytes
   * @returns Object with validation result and error message if invalid
   */
  static validateFile(mimeType: string, fileSize: number): { isValid: boolean; error?: string } {
    // Validate file type
    if (!this.isValidFileType(mimeType)) {
      return {
        isValid: false,
        error: `File type ${mimeType} is not allowed. Allowed types: ${ALL_ALLOWED_TYPES.join(', ')}`
      };
    }

    // Get file type category
    const fileTypeCategory = this.getFileTypeCategory(mimeType);

    // Validate file size
    if (!this.isValidFileSize(fileSize, fileTypeCategory)) {
      const maxSize = this.getMaxFileSize(fileTypeCategory);
      return {
        isValid: false,
        error: `File size ${fileSize} bytes exceeds maximum allowed size of ${maxSize} bytes for ${fileTypeCategory} files`
      };
    }

    return { isValid: true };
  }
}