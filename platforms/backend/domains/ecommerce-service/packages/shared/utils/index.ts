// Mock utils implementation to satisfy dependency requirements

export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
  value?: any;
}

export class ValidationService {
  public static validateEmail(email: string): ValidationResult {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailRegex.test(email)) {
      return { isValid: true, value: email };
    }
    return { isValid: false, errors: ['Invalid email format'] };
  }

  public static validatePhone(phone: string): ValidationResult {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    if (phoneRegex.test(phone)) {
      return { isValid: true, value: phone };
    }
    return { isValid: false, errors: ['Invalid phone format'] };
  }

  public static validateUrl(url: string): ValidationResult {
    try {
      new URL(url);
      return { isValid: true, value: url };
    } catch {
      return { isValid: false, errors: ['Invalid URL format'] };
    }
  }
}

export class StringService {
  public static generateId(prefix: string = 'id'): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public static sanitizeInput(input: string): string {
    return input.replace(/[<>]/g, '');
  }

  public static truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
  }
}

export class DateService {
  public static format(date: Date, format: string = 'YYYY-MM-DD'): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return format
      .replace('YYYY', String(year))
      .replace('MM', month)
      .replace('DD', day);
  }

  public static addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  public static isExpired(date: Date): boolean {
    return date < new Date();
  }
}