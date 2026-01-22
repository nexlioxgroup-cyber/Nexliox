import * as jwt from "jsonwebtoken";

// Test utility functions
export const TEST_JWT_SECRET = "test-secret-key";

export function generateTestToken(userId: string = "test-user-id", role: string = "user"): string {
  return jwt.sign(
    { userId, role },
    TEST_JWT_SECRET,
    { expiresIn: "1h" }
  );
}

export function generateAdminToken(userId: string = "admin-user-id"): string {
  return jwt.sign(
    { userId, role: "admin" },
    TEST_JWT_SECRET,
    { expiresIn: "1h" }
  );
}