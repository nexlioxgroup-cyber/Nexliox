import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  // Get value from localStorage or use initial value
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when state changes
  const setValue = (value: T) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}

// Hook for managing object in localStorage
export function useLocalStorageObject<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useLocalStorage<T>(key, initialValue);

  return [storedValue, setStoredValue];
}

// Hook for managing array in localStorage
export function useLocalStorageArray<T>(key: string, initialValue: T[]): [T[], (value: T[]) => void, {
  addItem: (item: T) => void;
  removeItem: (index: number) => void;
  updateItem: (index: number, item: T) => void;
  clear: () => void;
}] {
  const [array, setArray] = useLocalStorage<T[]>(key, initialValue);

  const addItem = (item: T) => {
    setArray([...array, item]);
  };

  const removeItem = (index: number) => {
    const newArray = [...array];
    newArray.splice(index, 1);
    setArray(newArray);
  };

  const updateItem = (index: number, item: T) => {
    const newArray = [...array];
    newArray[index] = item;
    setArray(newArray);
  };

  const clear = () => {
    setArray([]);
  };

  return [array, setArray, { addItem, removeItem, updateItem, clear }];
}

// Hook for managing boolean in localStorage
export function useLocalStorageBoolean(key: string, initialValue: boolean): [boolean, (value: boolean) => void] {
  const [value, setValue] = useLocalStorage(key, initialValue);

  return [value, setValue];
}

// Hook for managing string in localStorage
export function useLocalStorageString(key: string, initialValue: string): [string, (value: string) => void] {
  const [value, setValue] = useLocalStorage(key, initialValue);

  return [value, setValue];
}

// Hook for managing number in localStorage
export function useLocalStorageNumber(key: string, initialValue: number): [number, (value: number) => void] {
  const [value, setValue] = useLocalStorage(key, initialValue);

  return [value, setValue];
}