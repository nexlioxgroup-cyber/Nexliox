// Utility function to merge class names conditionally
export function cn(...classes: (string | boolean | null | undefined)[]): string {
  return classes
    .filter(Boolean)
    .join(' ')
    .trim();
}

// Enhanced class names utility with support for objects
export function cx(...args: Array<string | boolean | null | undefined | Record<string, boolean>>): string {
  const classNames: string[] = [];

  for (const arg of args) {
    if (!arg) continue;

    if (typeof arg === 'string') {
      classNames.push(arg);
    } else if (typeof arg === 'object') {
      // Handle object of className: condition pairs
      for (const [className, condition] of Object.entries(arg)) {
        if (condition) {
          classNames.push(className);
        }
      }
    }
  }

  return classNames.join(' ').trim();
}

// Utility to conditionally apply Tailwind classes
export function conditionalClassNames(
  baseClasses: string,
  ...conditions: Array<[string, boolean]>
): string {
  let result = baseClasses;

  for (const [classes, condition] of conditions) {
    if (condition) {
      result += ` ${classes}`;
    }
  }

  return result.trim();
}import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
 
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
