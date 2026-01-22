/**
 * Auth Service - Test Helpers
 */

import { getPrismaClient } from '../../src/infrastructure/database';

interface TestUser {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  verified: boolean;
}

export async function createTestUser(data: Partial<TestUser> = {}): Promise<TestUser> {
  const prisma = getPrismaClient();
  
  const defaultUser = {
    id: data.id || 'test-user-id',
    email: data.email || 'test@example.com',
    username: data.username || 'testuser',
    passwordHash: data.passwordHash || '$2b$10$hashedpassword',
    verified: data.verified ?? true,
  };

  // Create or update test user
  const user = await prisma.user.upsert({
    where: { email: defaultUser.email },
    update: defaultUser,
    create: {
      ...defaultUser,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  });

  return user as unknown as TestUser;
}

export async function deleteTestUser(email: string): Promise<void> {
  const prisma = getPrismaClient();
  
  try {
    await prisma.user.delete({
      where: { email },
    });
  } catch {
    // User may not exist
  }
}

export async function cleanupTestData(): Promise<void> {
  const prisma = getPrismaClient();
  
  // Clean up test data
  await prisma.refreshToken.deleteMany({
    where: {
      user: {
        email: {
          contains: 'test',
        },
      },
    },
  });

  await prisma.user.deleteMany({
    where: {
      email: {
        contains: 'test',
      },
    },
  });
}

export function generateTestToken(userId: string, expiresIn = 3600): string {
  // In production, this would generate a real JWT
  return `test-token-${userId}-${Date.now() + expiresIn * 1000}`;
}

export function generateRefreshToken(): string {
  return `refresh-${Date.now()}-${Math.random().toString(36).substring(7)}`;
}
