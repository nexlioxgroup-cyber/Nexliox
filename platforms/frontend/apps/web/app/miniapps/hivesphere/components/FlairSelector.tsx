'use client';

import React, { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Flair } from '../types';

interface FlairSelectorProps {
  flairs: Flair[];
  selectedFlair: Flair | null;
  onSelect: (flair: Flair | null) => void;
  placeholder?: string;
}

export const FlairSelector: React.FC<FlairSelectorProps> = ({
  flairs,
  selectedFlair,
  onSelect,
  placeholder = 'Add flair',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = (flair: Flair) => {
    onSelect(flair);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(null);
  };

  if (flairs.length === 0) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 rounded-full border transition-colors ${
          selectedFlair
            ? 'border-gray-300 dark:border-gray-600'
            : 'border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400'
        }`}
      >
        {selectedFlair ? (
          <>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
              style={{
                backgroundColor: selectedFlair.backgroundColor,
                color: selectedFlair.textColor,
              }}
            >
              {selectedFlair.emoji && <span className="mr-1">{selectedFlair.emoji}</span>}
              {selectedFlair.text}
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            >
              <X className="w-3 h-3 text-gray-500" />
            </button>
          </>
        ) : (
          <>
            <span className="text-sm text-gray-500">{placeholder}</span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 min-w-[200px] max-h-64 overflow-auto">
            <div className="p-2">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 px-2">
                Select Flair
              </p>
              <div className="space-y-1">
                {flairs.map((flair) => (
                  <button
                    key={flair.id}
                    type="button"
                    onClick={() => handleSelect(flair)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-left ${
                      selectedFlair?.id === flair.id ? 'bg-gray-100 dark:bg-gray-700' : ''
                    }`}
                  >
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                      style={{
                        backgroundColor: flair.backgroundColor,
                        color: flair.textColor,
                      }}
                    >
                      {flair.emoji && <span className="mr-1">{flair.emoji}</span>}
                      {flair.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FlairSelector;
