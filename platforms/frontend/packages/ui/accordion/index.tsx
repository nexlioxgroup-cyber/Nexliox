import * as React from 'react';
import { useState } from 'react';

export interface AccordionItem {
  title: string;
  content: React.ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  multiple?: boolean;
  className?: string;
}

const Accordion = ({ items, multiple = false, className }: AccordionProps) => {
  const [activeIndexes, setActiveIndexes] = useState<number[]>([]);

  const toggleItem = (index: number) => {
    if (items[index].disabled) return;

    if (multiple) {
      setActiveIndexes(prev =>
        prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
      );
    } else {
      setActiveIndexes(prev => (prev.includes(index) ? [] : [index]));
    }
  };

  return (
    <div className={`divide-y divide-gray-200 rounded-md border border-gray-200 ${className || ''}`}>
      {items.map((item, index) => (
        <div key={index}>
          <button
            className={`flex w-full items-center justify-between p-4 text-left font-medium ${
              item.disabled ? 'text-gray-400 cursor-not-allowed' : 'text-gray-900 hover:bg-gray-50'
            }`}
            onClick={() => toggleItem(index)}
            disabled={item.disabled}
            aria-expanded={activeIndexes.includes(index)}
            aria-controls={`accordion-content-${index}`}
          >
            <span>{item.title}</span>
            <svg
              className={`h-5 w-5 transform transition-transform ${
                activeIndexes.includes(index) ? 'rotate-180' : ''
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <div
            id={`accordion-content-${index}`}
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              activeIndexes.includes(index) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="p-4 text-gray-700">{item.content}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export { Accordion };