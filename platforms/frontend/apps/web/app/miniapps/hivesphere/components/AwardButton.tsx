'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Gift, X, Loader2 } from 'lucide-react';
import { Award } from '../types';

interface AwardButtonProps {
  targetType: 'post' | 'comment';
  targetId: string;
  availableAwards?: Award[];
  userCoins?: number;
  onAwardGiven?: (awardId: string) => void;
}

const defaultAwards: Award[] = [
  {
    id: 'helpful',
    name: 'Helpful',
    description: 'For helpful content',
    iconUrl: '/awards/helpful.png',
    price: 150,
    coinReward: 0,
    premiumDays: 0,
    rarity: 'common',
    category: 'community',
    isEnabled: true,
  },
  {
    id: 'silver',
    name: 'Silver',
    description: 'Shows Silver Award',
    iconUrl: '/awards/silver.png',
    price: 100,
    coinReward: 0,
    premiumDays: 0,
    rarity: 'common',
    category: 'community',
    isEnabled: true,
  },
  {
    id: 'gold',
    name: 'Gold',
    description: '100 Coins & 1 week Premium',
    iconUrl: '/awards/gold.png',
    price: 500,
    coinReward: 100,
    premiumDays: 7,
    rarity: 'rare',
    category: 'premium',
    isEnabled: true,
  },
  {
    id: 'platinum',
    name: 'Platinum',
    description: '700 Coins & 1 month Premium',
    iconUrl: '/awards/platinum.png',
    price: 1800,
    coinReward: 700,
    premiumDays: 30,
    rarity: 'epic',
    category: 'premium',
    isEnabled: true,
  },
];

export const AwardButton: React.FC<AwardButtonProps> = ({
  targetType,
  targetId,
  availableAwards = defaultAwards,
  userCoins = 0,
  onAwardGiven,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedAward, setSelectedAward] = useState<Award | null>(null);
  const [isAwarding, setIsAwarding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGiveAward = async () => {
    if (!selectedAward) return;

    if (userCoins < selectedAward.price) {
      setError('Not enough coins');
      return;
    }

    setIsAwarding(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/${targetType}s/${targetId}/awards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ awardId: selectedAward.id }),
      });

      if (!response.ok) {
        throw new Error('Failed to give award');
      }

      onAwardGiven?.(selectedAward.id);
      setIsOpen(false);
      setSelectedAward(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsAwarding(false);
    }
  };

  const rarityColors = {
    common: 'border-gray-300 dark:border-gray-600',
    rare: 'border-blue-400',
    epic: 'border-purple-400',
    legendary: 'border-yellow-400',
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm font-medium"
      >
        <Gift className="w-4 h-4" />
        <span>Award</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-lg w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Give an Award
              </h2>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  💰 {userCoins.toLocaleString()} coins
                </span>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            {/* Awards grid */}
            <div className="flex-1 overflow-auto p-4">
              <div className="grid grid-cols-4 gap-3">
                {availableAwards.map((award) => (
                  <button
                    key={award.id}
                    onClick={() => setSelectedAward(award)}
                    disabled={userCoins < award.price}
                    className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${
                      selectedAward?.id === award.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : `${rarityColors[award.rarity]} hover:bg-gray-50 dark:hover:bg-gray-800`
                    } ${
                      userCoins < award.price ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <div className="relative w-10 h-10 mb-2">
                      <Image
                        src={award.iconUrl}
                        alt={award.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-900 dark:text-gray-100 text-center">
                      {award.name}
                    </span>
                    <span className="text-xs text-gray-500">{award.price}</span>
                  </button>
                ))}
              </div>

              {/* Selected award details */}
              {selectedAward && (
                <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="relative w-12 h-12">
                      <Image
                        src={selectedAward.iconUrl}
                        alt={selectedAward.name}
                        fill
                        className="object-contain"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                        {selectedAward.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedAward.description}
                      </p>
                      {selectedAward.coinReward > 0 && (
                        <p className="text-sm text-yellow-600">
                          +{selectedAward.coinReward} coins to recipient
                        </p>
                      )}
                      {selectedAward.premiumDays > 0 && (
                        <p className="text-sm text-purple-600">
                          +{selectedAward.premiumDays} days Premium
                        </p>
                      )}
                    </div>
                    <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                      {selectedAward.price} 💰
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <p className="mt-4 text-sm text-red-600 text-center">{error}</p>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 font-medium rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleGiveAward}
                disabled={!selectedAward || isAwarding}
                className="px-6 py-2 bg-yellow-500 text-white font-medium rounded-full hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isAwarding && <Loader2 className="w-4 h-4 animate-spin" />}
                Give Award
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AwardButton;
