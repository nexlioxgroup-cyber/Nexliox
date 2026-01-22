import * as React from 'react';
import { useState, useRef, useEffect } from 'react';

export interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  position?: 'top' | 'right' | 'bottom' | 'left';
  trigger?: 'hover' | 'click';
  delay?: number;
}

const Tooltip = ({ 
  children, 
  content, 
  position = 'top', 
  trigger = 'hover', 
  delay = 0 
}: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isTransitioned, setIsTransitioned] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  let timeoutId: NodeJS.Timeout;

  const showTooltip = () => {
    timeoutId = setTimeout(() => {
      setIsVisible(true);
      setTimeout(() => setIsTransitioned(true), 10); // Small delay for transition
    }, delay);
  };

  const hideTooltip = () => {
    clearTimeout(timeoutId);
    setIsTransitioned(false);
    setTimeout(() => setIsVisible(false), 300); // Match CSS transition duration
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(event.target as Node) &&
          tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        hideTooltip();
      }
    };

    if (trigger === 'click' && isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isVisible, trigger]);

  const positionClasses = {
    top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
    right: 'top-1/2 left-full transform -translate-y-1/2 ml-2',
    bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
    left: 'top-1/2 right-full transform -translate-y-1/2 mr-2',
  };

  return (
    <div className="relative inline-block">
      <span
        ref={triggerRef}
        onMouseEnter={trigger === 'hover' ? showTooltip : undefined}
        onMouseLeave={trigger === 'hover' ? hideTooltip : undefined}
        onClick={trigger === 'click' ? (isVisible ? hideTooltip : showTooltip) : undefined}
        className="cursor-default"
      >
        {children}
      </span>
      
      {isVisible && (
        <div
          ref={tooltipRef}
          className={`absolute z-50 bg-gray-900 text-white text-xs rounded py-1 px-2 min-w-max transition-opacity duration-300 ${
            positionClasses[position]
          } ${isTransitioned ? 'opacity-100' : 'opacity-0'}`}
        >
          {content}
          <div
            className={`absolute w-0 h-0 border-8 border-transparent ${
              position === 'top' ? 'top-full left-1/2 -ml-4 border-t-gray-900' :
              position === 'right' ? 'top-1/2 left-0 -mt-4 border-r-gray-900' :
              position === 'bottom' ? 'bottom-full left-1/2 -ml-4 border-b-gray-900' :
              'top-1/2 right-0 -mt-4 border-l-gray-900'
            }`}
          />
        </div>
      )}
    </div>
  );
};

export { Tooltip };