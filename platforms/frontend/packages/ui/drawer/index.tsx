import * as React from 'react';
import { createPortal } from 'react-dom';

export interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  position?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  showCloseButton?: boolean;
  backdrop?: boolean;
}

const Drawer = ({
  isOpen,
  onClose,
  children,
  position = 'right',
  size = 'md',
  showCloseButton = true,
  backdrop = true,
}: DrawerProps) => {
  const positionClasses = {
    left: `top-0 bottom-0 ${size === 'full' ? 'left-0 w-full' : size === 'lg' ? 'left-0 w-96' : size === 'xl' ? 'left-0 w-2/3' : 'left-0 w-80'}`,
    right: `top-0 bottom-0 ${size === 'full' ? 'right-0 w-full' : size === 'lg' ? 'right-0 w-96' : size === 'xl' ? 'right-0 w-2/3' : 'right-0 w-80'}`,
    top: `left-0 right-0 ${size === 'full' ? 'top-0 h-full' : size === 'lg' ? 'top-0 h-96' : size === 'xl' ? 'top-0 h-2/3' : 'top-0 h-80'}`,
    bottom: `left-0 right-0 ${size === 'full' ? 'bottom-0 h-full' : size === 'lg' ? 'bottom-0 h-96' : size === 'xl' ? 'bottom-0 h-2/3' : 'bottom-0 h-80'}`,
  };

  if (!isOpen) return null;

  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-hidden">
      {backdrop && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />
      )}
      <div
        className={`fixed bg-white shadow-xl transition-transform duration-300 ease-in-out transform ${
          position === 'left' ? '-translate-x-full' : 
          position === 'right' ? 'translate-x-full' : 
          position === 'top' ? '-translate-y-full' : 
          'translate-y-full'
        } ${positionClasses[position]} ${
          isOpen 
            ? position === 'left' || position === 'right' 
              ? 'translate-x-0' 
              : 'translate-y-0'
            : ''
        }`}
      >
        <div className="relative h-full overflow-y-auto p-4">
          {showCloseButton && (
            <button
              type="button"
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-500 focus:outline-none"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
          <div className="mt-6">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export { Drawer };