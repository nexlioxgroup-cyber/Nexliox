'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MessageSquare,
  Share2,
  MoreHorizontal,
  Award,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Edit,
  Trash,
} from 'lucide-react';
import { Comment } from '../types';
import { formatVoteCount, getTimeAgo } from '../utils';
import { VoteButton } from './VoteButton';
import { UserFlair } from './UserFlair';
import { useCreateComment, useCommentActions } from '../hooks/useComments';

interface CommentThreadProps {
  comment: Comment;
  postId: string;
  depth?: number;
  maxDepth?: number;
  onReplyAdded?: (comment: Comment) => void;
  onCommentDeleted?: (commentId: string) => void;
  currentUserId?: string;
}

export const CommentThread: React.FC<CommentThreadProps> = ({
  comment,
  postId,
  depth = 0,
  maxDepth = 10,
  onReplyAdded,
  onCommentDeleted,
  currentUserId,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(comment.isCollapsed);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  const { createComment, isLoading: isReplying } = useCreateComment();
  const { deleteComment, editComment, isLoading: isActioning } = useCommentActions(comment.id);

  const isAuthor = currentUserId === comment.authorId;

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      const newComment = await createComment({
        postId,
        parentId: comment.id,
        content: replyContent,
      });
      setReplyContent('');
      setShowReplyForm(false);
      onReplyAdded?.(newComment);
    } catch (error) {
      console.error('Failed to post reply:', error);
    }
  };

  const handleEdit = async () => {
    try {
      await editComment(editContent);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to edit comment:', error);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    try {
      await deleteComment();
      onCommentDeleted?.(comment.id);
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };

  const depthColors = [
    'border-l-blue-500',
    'border-l-green-500',
    'border-l-yellow-500',
    'border-l-red-500',
    'border-l-purple-500',
    'border-l-pink-500',
    'border-l-indigo-500',
    'border-l-teal-500',
  ];

  const borderColor = depthColors[depth % depthColors.length];

  if (comment.isDeleted) {
    return (
      <div className={`pl-4 border-l-2 ${borderColor} ml-${Math.min(depth * 2, 8)}`}>
        <div className="py-2 text-gray-500 italic text-sm">[deleted]</div>
        {comment.replies.length > 0 && (
          <div className="mt-2">
            {comment.replies.map((reply) => (
              <CommentThread
                key={reply.id}
                comment={reply}
                postId={postId}
                depth={depth + 1}
                maxDepth={maxDepth}
                onReplyAdded={onReplyAdded}
                onCommentDeleted={onCommentDeleted}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${depth > 0 ? `pl-4 border-l-2 ${borderColor}` : ''}`}
      style={{ marginLeft: depth > 0 ? '0.5rem' : 0 }}
    >
      {/* Collapse button */}
      {isCollapsed ? (
        <button
          onClick={() => setIsCollapsed(false)}
          className="flex items-center gap-2 py-2 text-sm text-gray-500 hover:text-gray-700"
        >
          <ChevronDown className="w-4 h-4" />
          <span className="font-medium">{comment.authorUsername}</span>
          <span>{formatVoteCount(comment.score)} points</span>
          <span>•</span>
          <span>{getTimeAgo(comment.createdAt)}</span>
          <span>•</span>
          <span>{comment.replyCount} replies</span>
        </button>
      ) : (
        <div className="py-2">
          {/* Comment header */}
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-1">
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
            >
              <ChevronUp className="w-3 h-3" />
            </button>

            <Link
              href={`/miniapps/hivesphere/user/${comment.authorUsername}`}
              className={`font-medium hover:underline ${
                comment.isAuthorOP
                  ? 'text-blue-600'
                  : comment.isAuthorMod
                  ? 'text-green-600'
                  : comment.isAuthorAdmin
                  ? 'text-red-600'
                  : 'text-gray-900 dark:text-gray-100'
              }`}
            >
              {comment.authorUsername}
              {comment.isAuthorOP && (
                <span className="ml-1 text-xs bg-blue-100 text-blue-600 px-1 rounded">OP</span>
              )}
              {comment.isAuthorMod && (
                <span className="ml-1 text-xs bg-green-100 text-green-600 px-1 rounded">MOD</span>
              )}
              {comment.isAuthorAdmin && (
                <span className="ml-1 text-xs bg-red-100 text-red-600 px-1 rounded">ADMIN</span>
              )}
            </Link>

            {comment.authorFlair && <UserFlair flair={comment.authorFlair} />}

            <span>{formatVoteCount(comment.score)} points</span>
            <span>•</span>
            <span>{getTimeAgo(comment.createdAt)}</span>
            {comment.editedAt && <span>(edited)</span>}

            {/* Awards */}
            {comment.awards.length > 0 && (
              <div className="flex items-center gap-1">
                {comment.awards.slice(0, 3).map((award) => (
                  <Image
                    key={award.id}
                    src={award.awardIconUrl}
                    alt={award.awardName}
                    width={14}
                    height={14}
                    className="rounded"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Comment content */}
          {isEditing ? (
            <div className="my-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
                rows={4}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleEdit}
                  disabled={isActioning}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div
              className="text-gray-800 dark:text-gray-200 text-sm prose prose-sm dark:prose-invert max-w-none mb-2"
              dangerouslySetInnerHTML={{ __html: comment.contentHtml }}
            />
          )}

          {/* Comment actions */}
          <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400 text-xs">
            <VoteButton
              score={comment.score}
              voteStatus={comment.voteStatus}
              type="comment"
              id={comment.id}
              compact
            />

            <button
              onClick={() => setShowReplyForm(!showReplyForm)}
              className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 font-medium"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Reply</span>
            </button>

            <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 font-medium">
              <Award className="w-3.5 h-3.5" />
              <span>Award</span>
            </button>

            <button className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 font-medium">
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>

              {showMenu && (
                <div className="absolute left-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                  <button className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700">
                    Save
                  </button>
                  {isAuthor && (
                    <>
                      <button
                        onClick={() => {
                          setIsEditing(true);
                          setShowMenu(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          handleDelete();
                          setShowMenu(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500 flex items-center gap-2"
                      >
                        <Trash className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </>
                  )}
                  <button className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500 flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Report
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Reply form */}
          {showReplyForm && (
            <form onSubmit={handleSubmitReply} className="mt-3">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder={`Reply to ${comment.authorUsername}...`}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm resize-none"
                rows={4}
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="submit"
                  disabled={isReplying || !replyContent.trim()}
                  className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-sm font-medium disabled:opacity-50"
                >
                  {isReplying ? 'Posting...' : 'Reply'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyForm(false);
                    setReplyContent('');
                  }}
                  className="px-4 py-1.5 bg-gray-200 dark:bg-gray-700 rounded-full text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Nested replies */}
          {comment.replies.length > 0 && depth < maxDepth && (
            <div className="mt-2">
              {comment.replies.map((reply) => (
                <CommentThread
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  depth={depth + 1}
                  maxDepth={maxDepth}
                  onReplyAdded={onReplyAdded}
                  onCommentDeleted={onCommentDeleted}
                  currentUserId={currentUserId}
                />
              ))}
            </div>
          )}

          {/* Load more replies button */}
          {comment.replies.length === 0 && comment.replyCount > 0 && depth < maxDepth && (
            <button className="mt-2 text-sm text-blue-600 hover:underline">
              Load {comment.replyCount} more replies
            </button>
          )}

          {/* Continue thread button */}
          {depth >= maxDepth && comment.replyCount > 0 && (
            <Link
              href={`${comment.permalink}`}
              className="mt-2 text-sm text-blue-600 hover:underline block"
            >
              Continue this thread →
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default CommentThread;
