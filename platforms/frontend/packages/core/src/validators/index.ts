import { z } from 'zod';

/**
 * A collection of Zod schemas for form validation.
 */
export const Validators = {
  email: z.string().email({ message: 'Invalid email address' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters long' })
    .regex(/[a-zA-Z]/, { message: 'Password must contain at least one letter' })
    .regex(/[0-9]/, { message: 'Password must contain at least one number' })
    .regex(/[^a-zA-Z0-9]/, { message: 'Password must contain at least one special character' }),
  notEmpty: (fieldName: string) => z.string().min(1, { message: `${fieldName} is required` }),
};

/**
 * Creates a Zod schema to validate that two fields match.
 * @param field1 The name of the first field.
 * @param field2 The name of the second field.
 * @param message The error message to display on failure.
 * @returns A Zod refinement object.
 */
export const fieldsMatch = (field1: string, field2: string, message: string) => {
  return (data: any) => data[field1] === data[field2];
};

// Example Usage:
/*
const SignUpSchema = z.object({
  email: Validators.email,
  password: Validators.password,
  confirmPassword: Validators.password,
}).refine(fieldsMatch('password', 'confirmPassword', 'Passwords do not match'), {
  message: 'Passwords do not match',
  path: ['confirmPassword'], // Path to display the error on
});
*/
