import * as React from 'react';
import { useState, useRef, useEffect } from 'react';

export interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const Popover = ({ 
  trigger, 
  children, 
  position = 'bottom', 
  align = 'center',
  isOpen: controlledIsOpen,
  onOpenChange 
}: PopoverProps) => {
  const [uncontrolledIsOpen, setUncontrolledIsOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : uncontrolledIsOpen;
  
  const togglePopover = () => {
    const newState = !isOpen;
    if (!isControlled) {
      setUncontrolledIsOpen(newState);
    }
    onOpenChange?.(newState);
  };

  const closePopover = () => {
    if (isControlled) {
      onOpenChange?.(false);
    } else {
      setUncontrolledIsOpen(false);
    }
  };

  const triggerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(event.target as Node) &&
          popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        closePopover();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  const positionClasses = {
    top: 'bottom-full mb-2',
    right: 'left-full ml-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
  };

  const alignClasses = {
    start: position === 'top' || position === 'bottom' ? 'left-0' : 'top-0',
    center: position === 'top' || position === 'bottom' ? 'left-1/2 transform -translate-x-1/2' : 'top-1/2 transform -translate-y-1/2',
    end: position === 'top' || position === 'bottom' ? 'right-0' : 'bottom-0',
  };

  return (
    <div className="relative inline-block">
      <div ref={triggerRef} onClick={togglePopover} className="cursor-pointer">
        {trigger}
      </div>
      
      {isOpen && (
        <div
          ref={popoverRef}
          className={`absolute z-50 bg-white border border-gray-200 rounded-md shadow-lg p-4 min-w-max ${positionClasses[position]} ${alignClasses[align]}`}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export { Popover };