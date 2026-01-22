// Email validator
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validator with customizable requirements
export const validatePassword = (
  password: string,
  options: {
    minLength?: number;
    requireUppercase?: boolean;
    requireLowercase?: boolean;
    requireNumbers?: boolean;
    requireSpecialChars?: boolean;
  } = {}
): { isValid: boolean; errors: string[] } => {
  const {
    minLength = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumbers = true,
    requireSpecialChars = true,
  } = options;

  const errors: string[] = [];

  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`);
  }

  if (requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (requireLowercase && !/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (requireNumbers && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Phone number validator (US format)
export const validatePhone = (phone: string): boolean => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  // Check if it's exactly 10 digits
  return cleaned.length === 10;
};

// URL validator
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};

// Username validator
export const validateUsername = (username: string): boolean => {
  // Allow alphanumeric characters, underscores, and hyphens
  // Length between 3 and 30 characters
  const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/;
  return usernameRegex.test(username);
};

// Name validator (for first/last names)
export const validateName = (name: string): boolean => {
  // Allow letters, spaces, hyphens, and apostrophes
  // Length between 1 and 50 characters
  const nameRegex = /^[a-zA-Z\s'-]{1,50}$/;
  return nameRegex.test(name);
};

// Date validator
export const validateDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date.getTime());
};

// Numeric validator
export const validateNumeric = (value: string): boolean => {
  return !isNaN(parseFloat(value)) && isFinite(Number(value));
};

// Integer validator
export const validateInteger = (value: string): boolean => {
  const num = Number(value);
  return Number.isInteger(num);
};

// Positive number validator
export const validatePositiveNumber = (value: string): boolean => {
  const num = Number(value);
  return !isNaN(num) && num > 0;
};

// Minimum length validator
export const validateMinLength = (value: string, minLength: number): boolean => {
  return value.length >= minLength;
};

// Maximum length validator
export const validateMaxLength = (value: string, maxLength: number): boolean => {
  return value.length <= maxLength;
};

// Exact length validator
export const validateExactLength = (value: string, length: number): boolean => {
  return value.length === length;
};

// Minimum value validator for numbers
export const validateMinValue = (value: number, minValue: number): boolean => {
  return value >= minValue;
};

// Maximum value validator for numbers
export const validateMaxValue = (value: number, maxValue: number): boolean => {
  return value <= maxValue;
};

// Required field validator
export const validateRequired = (value: string | number | boolean | object | null | undefined): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (typeof value === 'number') return true; // Numbers are always valid if not NaN
  if (typeof value === 'boolean') return true; // Booleans are always valid
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return false;
};

// Array required validator
export const validateRequiredArray = (array: any[]): boolean => {
  return Array.isArray(array) && array.length > 0;
};

// Custom validator function
export const validateCustom = (
  value: any,
  validator: (value: any) => boolean,
  errorMessage: string
): { isValid: boolean; error: string | null } => {
  const isValid = validator(value);
  return {
    isValid,
    error: isValid ? null : errorMessage,
  };
};

// Validator for form fields with multiple validations
export interface FieldValidator {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: string) => boolean;
  customMessage?: string;
}

export const validateField = (
  value: string,
  validator: FieldValidator
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (validator.required && !validateRequired(value)) {
    errors.push('This field is required');
  }

  if (value && validator.minLength && !validateMinLength(value, validator.minLength)) {
    errors.push(`Minimum length is ${validator.minLength} characters`);
  }

  if (value && validator.maxLength && !validateMaxLength(value, validator.maxLength)) {
    errors.push(`Maximum length is ${validator.maxLength} characters`);
  }

  if (value && validator.pattern && !validator.pattern.test(value)) {
    errors.push(validator.customMessage || 'Invalid format');
  }

  if (value && validator.customValidator && !validator.customValidator(value)) {
    errors.push(validator.customMessage || 'Invalid value');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Validator for confirming password matches
export const validatePasswordMatch = (password: string, confirmPassword: string): boolean => {
  return password === confirmPassword;
};

// Validator for minimum age (for date of birth)
export const validateMinAge = (dateOfBirth: string, minAge: number): boolean => {
  const birthDate = new Date(dateOfBirth);
  const today = new Date();
  const age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  // Adjust for cases where birthday hasn't occurred yet this year
  const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) 
    ? age - 1 
    : age;

  return actualAge >= minAge;
};

// Validator for credit card number
export const validateCreditCard = (cardNumber: string): boolean => {
  // Remove spaces and hyphens
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  
  // Check if it's numeric and has valid length
  if (!/^\d+$/.test(cleaned) || ![13, 14, 15, 16, 19].includes(cleaned.length)) {
    return false;
  }

  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};