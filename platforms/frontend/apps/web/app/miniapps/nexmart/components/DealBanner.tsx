'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Zap, Tag } from 'lucide-react';

interface Deal {
  id: string;
  title: string;
  description?: string;
  discountPercentage: number;
  imageUrl?: string;
  endTime?: Date;
  link: string;
  type: 'lightning' | 'daily' | 'clearance' | 'prime';
}

interface DealBannerProps {
  deal: Deal;
  variant?: 'default' | 'compact' | 'featured';
}

export const DealBanner: React.FC<DealBannerProps> = ({ deal, variant = 'default' }) => {
  const [timeLeft, setTimeLeft] = React.useState<{
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  React.useEffect(() => {
    if (!deal.endTime) return;

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const end = new Date(deal.endTime!).getTime();
      const difference = end - now;

      if (difference <= 0) {
        setTimeLeft(null);
        return;
      }

      setTimeLeft({
        hours: Math.floor(difference / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000)
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [deal.endTime]);

  const getTypeColor = (type: Deal['type']) => {
    switch (type) {
      case 'lightning':
        return 'from-orange-500 to-red-500';
      case 'daily':
        return 'from-blue-500 to-purple-500';
      case 'clearance':
        return 'from-green-500 to-teal-500';
      case 'prime':
        return 'from-blue-600 to-blue-800';
      default:
        return 'from-yellow-400 to-orange-500';
    }
  };

  if (variant === 'compact') {
    return (
      <Link href={deal.link}>
        <div className="flex items-center gap-3 p-3 bg-gradient-to-r ${getTypeColor(deal.type)} rounded-lg text-white">
          {deal.type === 'lightning' && <Zap className="w-5 h-5" />}
          {deal.type !== 'lightning' && <Tag className="w-5 h-5" />}
          <span className="font-semibold">{deal.title}</span>
          <span className="ml-auto font-bold">{deal.discountPercentage}% OFF</span>
        </div>
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link href={deal.link}>
        <div className="relative overflow-hidden rounded-xl group">
          <div className={`absolute inset-0 bg-gradient-to-r ${getTypeColor(deal.type)} opacity-90`} />
          {deal.imageUrl && (
            <Image
              src={deal.imageUrl}
              alt={deal.title}
              fill
              className="object-cover mix-blend-overlay group-hover:scale-105 transition-transform duration-300"
            />
          )}
          <div className="relative p-8 text-white">
            {/* Badge */}
            <div className="flex items-center gap-2 mb-2">
              {deal.type === 'lightning' && (
                <span className="flex items-center gap-1 px-3 py-1 bg-white/20 rounded-full text-sm font-semibold">
                  <Zap className="w-4 h-4" />
                  Lightning Deal
                </span>
              )}
              {deal.type === 'prime' && (
                <span className="px-3 py-1 bg-blue-900 rounded-full text-sm font-semibold">
                  Prime Exclusive
                </span>
              )}
            </div>

            {/* Content */}
            <h2 className="text-3xl font-bold mb-2">{deal.title}</h2>
            {deal.description && (
              <p className="text-white/80 mb-4 max-w-md">{deal.description}</p>
            )}

            <div className="flex items-center gap-6">
              {/* Discount */}
              <div className="bg-white text-black px-4 py-2 rounded-lg">
                <span className="text-3xl font-bold">{deal.discountPercentage}%</span>
                <span className="text-lg ml-1">OFF</span>
              </div>

              {/* Countdown */}
              {timeLeft && (
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span className="text-lg">Ends in</span>
                  <div className="flex gap-1">
                    <span className="bg-white/20 px-2 py-1 rounded font-mono font-bold">
                      {String(timeLeft.hours).padStart(2, '0')}
                    </span>
                    <span>:</span>
                    <span className="bg-white/20 px-2 py-1 rounded font-mono font-bold">
                      {String(timeLeft.minutes).padStart(2, '0')}
                    </span>
                    <span>:</span>
                    <span className="bg-white/20 px-2 py-1 rounded font-mono font-bold">
                      {String(timeLeft.seconds).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link href={deal.link}>
      <div className={`relative overflow-hidden rounded-lg bg-gradient-to-r ${getTypeColor(deal.type)} p-6 text-white group`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {deal.type === 'lightning' && <Zap className="w-5 h-5" />}
              {deal.type === 'daily' && <Tag className="w-5 h-5" />}
              <span className="text-sm font-semibold uppercase tracking-wide opacity-80">
                {deal.type.replace('_', ' ')} Deal
              </span>
            </div>
            <h3 className="text-xl font-bold mb-1">{deal.title}</h3>
            {deal.description && (
              <p className="text-sm opacity-80">{deal.description}</p>
            )}
          </div>

          <div className="text-right">
            <div className="text-4xl font-bold mb-1">{deal.discountPercentage}%</div>
            <div className="text-sm opacity-80">OFF</div>
          </div>
        </div>

        {timeLeft && (
          <div className="mt-4 flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4" />
            <span>Ends in {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s</span>
          </div>
        )}

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
      </div>
    </Link>
  );
};

export default DealBanner;
