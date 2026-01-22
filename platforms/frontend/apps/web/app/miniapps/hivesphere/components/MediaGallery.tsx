'use client';

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X, ZoomIn, Play } from 'lucide-react';
import { MediaItem } from '../types';

interface MediaGalleryProps {
  items: MediaItem[];
  maxPreview?: number;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  items,
  maxPreview = 4,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handlePrevious = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  }, [items.length]);

  const handleNext = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  }, [items.length]);

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setIsLightboxOpen(true);
  };

  const closeLightbox = () => {
    setIsLightboxOpen(false);
  };

  if (items.length === 0) return null;

  // Single item
  if (items.length === 1) {
    const item = items[0];
    return (
      <>
        <div
          className="relative rounded-lg overflow-hidden cursor-pointer group"
          onClick={() => openLightbox(0)}
        >
          {item.type === 'video' ? (
            <div className="relative aspect-video bg-black">
              <video
                src={item.url}
                poster={item.thumbnailUrl}
                className="w-full h-full object-contain"
                controls
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          ) : (
            <div className="relative aspect-video">
              <Image
                src={item.url}
                alt={item.caption || ''}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <ZoomIn className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          )}
        </div>
        {isLightboxOpen && (
          <Lightbox
            items={items}
            currentIndex={currentIndex}
            onClose={closeLightbox}
            onPrevious={handlePrevious}
            onNext={handleNext}
          />
        )}
      </>
    );
  }

  // Grid layout for multiple items
  const displayItems = items.slice(0, maxPreview);
  const remainingCount = items.length - maxPreview;

  const gridClass =
    displayItems.length === 2
      ? 'grid-cols-2'
      : displayItems.length === 3
      ? 'grid-cols-2'
      : 'grid-cols-2';

  return (
    <>
      <div className={`grid ${gridClass} gap-1 rounded-lg overflow-hidden`}>
        {displayItems.map((item, index) => (
          <div
            key={item.id}
            className={`relative cursor-pointer group ${
              displayItems.length === 3 && index === 0 ? 'row-span-2' : ''
            }`}
            onClick={() => openLightbox(index)}
          >
            <div className="relative aspect-square">
              {item.type === 'video' ? (
                <>
                  <Image
                    src={item.thumbnailUrl || item.url}
                    alt={item.caption || ''}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-black/60 rounded-full flex items-center justify-center">
                      <Play className="w-6 h-6 text-white ml-1" fill="white" />
                    </div>
                  </div>
                </>
              ) : (
                <Image
                  src={item.url}
                  alt={item.caption || ''}
                  fill
                  className="object-cover"
                />
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              
              {/* Show remaining count on last visible item */}
              {index === maxPreview - 1 && remainingCount > 0 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">
                    +{remainingCount}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isLightboxOpen && (
        <Lightbox
          items={items}
          currentIndex={currentIndex}
          onClose={closeLightbox}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />
      )}
    </>
  );
};

// Lightbox component
interface LightboxProps {
  items: MediaItem[];
  currentIndex: number;
  onClose: () => void;
  onPrevious: (e: React.MouseEvent) => void;
  onNext: (e: React.MouseEvent) => void;
}

const Lightbox: React.FC<LightboxProps> = ({
  items,
  currentIndex,
  onClose,
  onPrevious,
  onNext,
}) => {
  const currentItem = items[currentIndex];

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrevious(e as unknown as React.MouseEvent);
      if (e.key === 'ArrowRight') onNext(e as unknown as React.MouseEvent);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose, onPrevious, onNext]);

  return (
    <div
      className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-white/70 hover:text-white z-10"
      >
        <X className="w-8 h-8" />
      </button>

      {/* Navigation */}
      {items.length > 1 && (
        <>
          <button
            onClick={onPrevious}
            className="absolute left-4 p-2 text-white/70 hover:text-white z-10"
          >
            <ChevronLeft className="w-10 h-10" />
          </button>
          <button
            onClick={onNext}
            className="absolute right-4 p-2 text-white/70 hover:text-white z-10"
          >
            <ChevronRight className="w-10 h-10" />
          </button>
        </>
      )}

      {/* Content */}
      <div
        className="max-w-[90vw] max-h-[90vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {currentItem.type === 'video' ? (
          <video
            src={currentItem.url}
            controls
            autoPlay
            className="max-w-full max-h-[90vh]"
          />
        ) : (
          <Image
            src={currentItem.url}
            alt={currentItem.caption || ''}
            width={currentItem.width || 1920}
            height={currentItem.height || 1080}
            className="max-w-full max-h-[90vh] object-contain"
          />
        )}
      </div>

      {/* Counter */}
      {items.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 rounded-full text-white text-sm">
          {currentIndex + 1} / {items.length}
        </div>
      )}

      {/* Thumbnails */}
      {items.length > 1 && items.length <= 10 && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-2">
          {items.map((item, index) => (
            <button
              key={item.id}
              onClick={(e) => {
                e.stopPropagation();
                // Would need setCurrentIndex exposed
              }}
              className={`w-12 h-12 rounded overflow-hidden border-2 ${
                index === currentIndex ? 'border-white' : 'border-transparent'
              }`}
            >
              <Image
                src={item.thumbnailUrl || item.url}
                alt=""
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
