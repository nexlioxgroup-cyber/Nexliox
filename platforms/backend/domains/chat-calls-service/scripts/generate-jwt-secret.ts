#!/usr/bin/env ts-node

/**
 * Script to generate a secure JWT secret
 */

import * as crypto from 'crypto';

function generateJwtSecret(length: number = 64): string {
  // Generate a cryptographically secure random string
  return crypto.randomBytes(length).toString('hex');
}

function main() {
  const secret = generateJwtSecret();
  console.log('Generated JWT Secret:');
  console.log(secret);
  console.log('');
  console.log('To use this secret, replace the JWT_SECRET value in your .env file with this value.');
}

if (require.main === module) {
  main();
}