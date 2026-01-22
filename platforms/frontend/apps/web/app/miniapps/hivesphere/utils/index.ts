// HiveSphere Utility Functions

import { PostSortType, TopTimeRange, Comment } from '../types';

/**
 * Format vote count for display (e.g., 1.2k, 5.6M)
 */
export function formatVoteCount(count: number): string {
  if (count === 0) return '0';
  
  const absCount = Math.abs(count);
  const sign = count < 0 ? '-' : '';
  
  if (absCount < 1000) {
    return `${sign}${absCount}`;
  } else if (absCount < 10000) {
    const formatted = (absCount / 1000).toFixed(1);
    return `${sign}${formatted.replace(/\.0$/, '')}k`;
  } else if (absCount < 1000000) {
    const formatted = (absCount / 1000).toFixed(0);
    return `${sign}${formatted}k`;
  } else if (absCount < 10000000) {
    const formatted = (absCount / 1000000).toFixed(1);
    return `${sign}${formatted.replace(/\.0$/, '')}M`;
  } else {
    const formatted = (absCount / 1000000).toFixed(0);
    return `${sign}${formatted}M`;
  }
}

/**
 * Get relative time display (e.g., "2 hours ago", "3 days ago")
 */
export function getTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 0) return 'just now';
  
  const intervals: [number, string, string][] = [
    [31536000, 'year', 'years'],
    [2592000, 'month', 'months'],
    [604800, 'week', 'weeks'],
    [86400, 'day', 'days'],
    [3600, 'hour', 'hours'],
    [60, 'minute', 'minutes'],
    [1, 'second', 'seconds'],
  ];
  
  for (const [intervalSeconds, singular, plural] of intervals) {
    const count = Math.floor(seconds / intervalSeconds);
    if (count >= 1) {
      const unit = count === 1 ? singular : plural;
      return `${count} ${unit} ago`;
    }
  }
  
  return 'just now';
}

/**
 * Get short relative time (e.g., "2h", "3d")
 */
export function getShortTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo`;
  return `${Math.floor(seconds / 31536000)}y`;
}

/**
 * Calculate hot score for post sorting (Reddit-like algorithm)
 */
export function calculateHotScore(
  score: number,
  createdAt: string,
  commentCount: number = 0
): number {
  const date = new Date(createdAt);
  const epochSeconds = date.getTime() / 1000;
  const epoch = 1134028003; // Reddit epoch
  const secondsAge = epochSeconds - epoch;
  
  const order = Math.log10(Math.max(Math.abs(score), 1));
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  
  // Add small weight for comments
  const commentWeight = Math.log10(Math.max(commentCount, 1)) * 0.5;
  
  return sign * order + commentWeight + secondsAge / 45000;
}

/**
 * Calculate controversy score (Wilson score interval)
 */
export function calculateControversyScore(upvotes: number, downvotes: number): number {
  const totalVotes = upvotes + downvotes;
  if (totalVotes === 0) return 0;
  
  const magnitude = upvotes + downvotes;
  const balance = Math.abs(upvotes - downvotes);
  
  // Higher score = more controversial (lots of votes, balanced)
  return magnitude * (1 - balance / magnitude);
}

/**
 * Sort posts based on sort type
 */
export function sortPosts<T extends { score: number; createdAt: string; commentCount: number; upvotes: number; downvotes: number }>(
  posts: T[],
  sortType: PostSortType,
  timeRange?: TopTimeRange
): T[] {
  const sorted = [...posts];
  const now = new Date();
  
  // Filter by time range for 'top' sort
  const filterByTimeRange = (post: T): boolean => {
    if (sortType !== 'top' || !timeRange) return true;
    
    const postDate = new Date(post.createdAt);
    const diffMs = now.getTime() - postDate.getTime();
    
    const ranges: Record<TopTimeRange, number> = {
      hour: 3600000,
      day: 86400000,
      week: 604800000,
      month: 2592000000,
      year: 31536000000,
      all: Infinity,
    };
    
    return diffMs <= ranges[timeRange];
  };
  
  const filtered = sorted.filter(filterByTimeRange);
  
  switch (sortType) {
    case 'hot':
      return filtered.sort((a, b) => 
        calculateHotScore(b.score, b.createdAt, b.commentCount) -
        calculateHotScore(a.score, a.createdAt, a.commentCount)
      );
    
    case 'new':
      return filtered.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    
    case 'top':
      return filtered.sort((a, b) => b.score - a.score);
    
    case 'rising':
      // Recent posts with good score growth
      return filtered.sort((a, b) => {
        const ageA = (now.getTime() - new Date(a.createdAt).getTime()) / 3600000; // hours
        const ageB = (now.getTime() - new Date(b.createdAt).getTime()) / 3600000;
        const rateA = a.score / Math.max(ageA, 0.1);
        const rateB = b.score / Math.max(ageB, 0.1);
        return rateB - rateA;
      });
    
    case 'controversial':
      return filtered.sort((a, b) =>
        calculateControversyScore(b.upvotes, b.downvotes) -
        calculateControversyScore(a.upvotes, a.downvotes)
      );
    
    case 'best':
      // Wilson score interval for 'best' sorting
      return filtered.sort((a, b) => {
        const wilsonA = calculateWilsonScore(a.upvotes, a.downvotes);
        const wilsonB = calculateWilsonScore(b.upvotes, b.downvotes);
        return wilsonB - wilsonA;
      });
    
    default:
      return filtered;
  }
}

/**
 * Wilson score interval for sorting (used by Reddit's 'best' sort)
 */
export function calculateWilsonScore(upvotes: number, downvotes: number): number {
  const n = upvotes + downvotes;
  if (n === 0) return 0;
  
  const z = 1.96; // 95% confidence
  const phat = upvotes / n;
  
  return (
    (phat + (z * z) / (2 * n) -
      z * Math.sqrt((phat * (1 - phat) + (z * z) / (4 * n)) / n)) /
    (1 + (z * z) / n)
  );
}

/**
 * Parse markdown safely (basic implementation - use a proper library in production)
 */
export function parseMarkdown(text: string): string {
  if (!text) return '';
  
  let html = text;
  
  // Escape HTML
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Bold
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  
  // Italic
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/_(.+?)_/g, '<em>$1</em>');
  
  // Strikethrough
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');
  
  // Inline code
  html = html.replace(/`(.+?)`/g, '<code>$1</code>');
  
  // Links
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
  
  // Headings
  html = html.replace(/^### (.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1>$1</h1>');
  
  // Line breaks
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br/>');
  
  // Wrap in paragraph
  html = `<p>${html}</p>`;
  
  // Blockquotes
  html = html.replace(/&gt; (.+?)(<br\/>|<\/p>)/g, '<blockquote>$1</blockquote>$2');
  
  // Horizontal rules
  html = html.replace(/^---$/gm, '<hr/>');
  
  return html;
}

/**
 * Validate post content
 */
export function validatePost(input: {
  title: string;
  content?: string;
  url?: string;
  type: string;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  // Title validation
  if (!input.title || input.title.trim().length === 0) {
    errors.push('Title is required');
  } else if (input.title.length < 3) {
    errors.push('Title must be at least 3 characters');
  } else if (input.title.length > 300) {
    errors.push('Title must be less than 300 characters');
  }
  
  // Content validation for text posts
  if (input.type === 'text' && input.content) {
    if (input.content.length > 40000) {
      errors.push('Content must be less than 40,000 characters');
    }
  }
  
  // URL validation for link posts
  if (input.type === 'link') {
    if (!input.url || input.url.trim().length === 0) {
      errors.push('URL is required for link posts');
    } else {
      try {
        new URL(input.url);
      } catch {
        errors.push('Invalid URL format');
      }
    }
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Validate comment content
 */
export function validateComment(content: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!content || content.trim().length === 0) {
    errors.push('Comment cannot be empty');
  } else if (content.length > 10000) {
    errors.push('Comment must be less than 10,000 characters');
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Flatten nested comment tree to array with depth
 */
export function flattenComments(
  comments: Comment[],
  depth: number = 0,
  maxDepth: number = 10
): Comment[] {
  const result: Comment[] = [];
  
  for (const comment of comments) {
    result.push({ ...comment, depth });
    
    if (comment.replies && comment.replies.length > 0 && depth < maxDepth) {
      result.push(...flattenComments(comment.replies, depth + 1, maxDepth));
    }
  }
  
  return result;
}

/**
 * Build comment tree from flat array
 */
export function buildCommentTree(comments: Comment[]): Comment[] {
  const commentMap = new Map<string, Comment>();
  const rootComments: Comment[] = [];
  
  // First pass: create map of all comments
  for (const comment of comments) {
    commentMap.set(comment.id, { ...comment, replies: [] });
  }
  
  // Second pass: build tree
  for (const comment of comments) {
    const commentWithReplies = commentMap.get(comment.id)!;
    
    if (comment.parentId && commentMap.has(comment.parentId)) {
      const parent = commentMap.get(comment.parentId)!;
      parent.replies.push(commentWithReplies);
    } else {
      rootComments.push(commentWithReplies);
    }
  }
  
  return rootComments;
}

/**
 * Generate permalink for post
 */
export function generatePostPermalink(
  communityName: string,
  postId: string,
  postTitle: string
): string {
  const slug = postTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .substring(0, 50);
  
  return `/h/${communityName}/comments/${postId}/${slug}`;
}

/**
 * Generate permalink for comment
 */
export function generateCommentPermalink(
  communityName: string,
  postId: string,
  postTitle: string,
  commentId: string
): string {
  return `${generatePostPermalink(communityName, postId, postTitle)}/${commentId}`;
}

/**
 * Format member count
 */
export function formatMemberCount(count: number): string {
  if (count < 1000) return `${count} members`;
  if (count < 1000000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k members`;
  return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M members`;
}

/**
 * Format online count
 */
export function formatOnlineCount(count: number): string {
  if (count < 1000) return `${count} online`;
  if (count < 1000000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k online`;
  return `${(count / 1000000).toFixed(1).replace(/\.0$/, '')}M online`;
}

/**
 * Get flair style
 */
export function getFlairStyle(flair: { backgroundColor: string; textColor: string }): React.CSSProperties {
  return {
    backgroundColor: flair.backgroundColor,
    color: flair.textColor,
  };
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Check if URL is valid image
 */
export function isImageUrl(url: string): boolean {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
  const lowerUrl = url.toLowerCase();
  return imageExtensions.some(ext => lowerUrl.endsWith(ext)) ||
    lowerUrl.includes('imgur.com') ||
    lowerUrl.includes('i.redd.it');
}

/**
 * Check if URL is valid video
 */
export function isVideoUrl(url: string): boolean {
  const videoExtensions = ['.mp4', '.webm', '.mov'];
  const videoHosts = ['youtube.com', 'youtu.be', 'vimeo.com', 'v.redd.it', 'streamable.com'];
  const lowerUrl = url.toLowerCase();
  
  return videoExtensions.some(ext => lowerUrl.endsWith(ext)) ||
    videoHosts.some(host => lowerUrl.includes(host));
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + 
    Math.random().toString(36).substring(2, 15);
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: Parameters<T>) => ReturnType<T>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
