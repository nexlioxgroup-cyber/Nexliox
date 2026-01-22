'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Image as ImageIcon,
  Link as LinkIcon,
  AlignLeft,
  BarChart2,
  X,
  Plus,
  Loader2,
} from 'lucide-react';
import { PostType, Flair, CreatePostInput } from '../types';
import { useCreatePost } from '../hooks/usePosts';
import { validatePost } from '../utils';
import { FlairSelector } from './FlairSelector';

interface CreatePostFormProps {
  communityId: string;
  communityName: string;
  availableFlairs?: Flair[];
  onSuccess?: (postId: string) => void;
  onCancel?: () => void;
}

export const CreatePostForm: React.FC<CreatePostFormProps> = ({
  communityId,
  communityName,
  availableFlairs = [],
  onSuccess,
  onCancel,
}) => {
  const router = useRouter();
  const { createPost, isLoading, error: submitError } = useCreatePost();

  const [postType, setPostType] = useState<PostType>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [url, setUrl] = useState('');
  const [selectedFlair, setSelectedFlair] = useState<Flair | null>(null);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);
  const [pollDuration, setPollDuration] = useState(3); // days
  const [isNsfw, setIsNsfw] = useState(false);
  const [isSpoiler, setIsSpoiler] = useState(false);
  const [isOC, setIsOC] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const postTypes: { type: PostType; icon: React.ReactNode; label: string }[] = [
    { type: 'text', icon: <AlignLeft className="w-5 h-5" />, label: 'Post' },
    { type: 'image', icon: <ImageIcon className="w-5 h-5" />, label: 'Images & Video' },
    { type: 'link', icon: <LinkIcon className="w-5 h-5" />, label: 'Link' },
    { type: 'poll', icon: <BarChart2 className="w-5 h-5" />, label: 'Poll' },
  ];

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + mediaFiles.length > 20) {
      setErrors(['Maximum 20 files allowed']);
      return;
    }

    const newFiles = [...mediaFiles, ...files];
    setMediaFiles(newFiles);

    // Create previews
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setMediaPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeMedia = (index: number) => {
    URL.revokeObjectURL(mediaPreviews[index]);
    setMediaFiles((prev) => prev.filter((_, i) => i !== index));
    setMediaPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const addPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    // Validate
    const validation = validatePost({ title, content, url, type: postType });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Additional poll validation
    if (postType === 'poll') {
      const validOptions = pollOptions.filter((opt) => opt.trim());
      if (validOptions.length < 2) {
        setErrors(['Poll requires at least 2 options']);
        return;
      }
    }

    try {
      const input: CreatePostInput = {
        communityId,
        title,
        type: postType,
        content: postType === 'text' ? content : undefined,
        url: postType === 'link' ? url : undefined,
        mediaItems: postType === 'image' || postType === 'video' ? mediaFiles : undefined,
        pollOptions: postType === 'poll' ? pollOptions.filter((opt) => opt.trim()) : undefined,
        pollDuration: postType === 'poll' ? pollDuration : undefined,
        flairId: selectedFlair?.id,
        isNsfw,
        isSpoiler,
        isOC,
      };

      const post = await createPost(input);
      onSuccess?.(post.id);
      router.push(`/miniapps/hivesphere/communities/${communityName}/comments/${post.id}`);
    } catch (err) {
      // Error is handled by the hook
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Create a post in h/{communityName}
        </h2>
      </div>

      {/* Post type tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700">
        {postTypes.map(({ type, icon, label }) => (
          <button
            key={type}
            onClick={() => setPostType(type)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 font-medium text-sm transition-colors ${
              postType === type
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {icon}
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {/* Title */}
        <div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            maxLength={300}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="text-xs text-gray-500 text-right mt-1">
            {title.length}/300
          </div>
        </div>

        {/* Flair selector */}
        {availableFlairs.length > 0 && (
          <FlairSelector
            flairs={availableFlairs}
            selectedFlair={selectedFlair}
            onSelect={setSelectedFlair}
          />
        )}

        {/* Content based on type */}
        {postType === 'text' && (
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Text (optional)"
            rows={8}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        )}

        {postType === 'link' && (
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        )}

        {(postType === 'image' || postType === 'video') && (
          <div>
            <label className="block border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 transition-colors">
              <input
                type="file"
                multiple
                accept={postType === 'image' ? 'image/*,video/*' : 'video/*'}
                onChange={handleMediaChange}
                className="hidden"
              />
              <ImageIcon className="w-12 h-12 mx-auto text-gray-400 mb-2" />
              <p className="text-gray-600 dark:text-gray-400">
                Drag and drop or click to upload
              </p>
              <p className="text-sm text-gray-500">
                {postType === 'image' ? 'Images or videos' : 'Videos only'} (max 20 files)
              </p>
            </label>

            {/* Media previews */}
            {mediaPreviews.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-4">
                {mediaPreviews.map((preview, index) => (
                  <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                    <img
                      src={preview}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white hover:bg-black/70"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {postType === 'poll' && (
          <div className="space-y-3">
            {pollOptions.map((option, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => updatePollOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  maxLength={120}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                />
                {pollOptions.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removePollOption(index)}
                    className="p-2 text-gray-400 hover:text-red-500"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}

            {pollOptions.length < 6 && (
              <button
                type="button"
                onClick={addPollOption}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Option
              </button>
            )}

            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600 dark:text-gray-400">
                Voting ends in:
              </label>
              <select
                value={pollDuration}
                onChange={(e) => setPollDuration(Number(e.target.value))}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
              >
                <option value={1}>1 day</option>
                <option value={3}>3 days</option>
                <option value={7}>1 week</option>
              </select>
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="flex flex-wrap gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isOC}
              onChange={(e) => setIsOC(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">OC</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isSpoiler}
              onChange={(e) => setIsSpoiler(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Spoiler</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isNsfw}
              onChange={(e) => setIsNsfw(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-red-600">NSFW</span>
          </label>
        </div>

        {/* Errors */}
        {(errors.length > 0 || submitError) && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            {errors.map((error, index) => (
              <p key={index} className="text-sm text-red-600">
                {error}
              </p>
            ))}
            {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 text-gray-700 dark:text-gray-300 font-medium rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !title.trim()}
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            Post
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostForm;
