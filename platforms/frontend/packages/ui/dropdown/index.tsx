import * as React from 'react';
import { useState, useRef, useEffect } from 'react';

export interface DropdownItem {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  href?: string;
  separator?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  position?: 'left' | 'right' | 'center';
  className?: string;
}

const Dropdown = ({ trigger, items, position = 'left', className }: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node) &&
          triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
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
    left: 'left-0',
    right: 'right-0',
    center: 'left-1/2 transform -translate-x-1/2',
  };

  const handleItemClick = (item: DropdownItem) => {
    if (item.onClick) {
      item.onClick();
    }
    if (!item.href) {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative inline-block text-left">
      <div ref={triggerRef} onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>

      {isOpen && (
        <div
          ref={dropdownRef}
          className={`absolute z-50 mt-2 w-56 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none ${positionClasses[position]} ${className || ''}`}
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="menu-button"
        >
          <div className="py-1" role="none">
            {items.map((item, index) => (
              item.separator ? (
                <div key={`separator-${index}`} className="my-1 h-px bg-gray-200" />
              ) : (
                <a
                  key={index}
                  href={item.href || '#'}
                  className={`block px-4 py-2 text-sm ${
                    item.disabled
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={(e) => {
                    if (item.disabled) {
                      e.preventDefault();
                      return;
                    }
                    handleItemClick(item);
                  }}
                  role="menuitem"
                  tabIndex={item.disabled ? -1 : 0}
                >
                  {item.label}
                </a>
              )
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export { Dropdown };