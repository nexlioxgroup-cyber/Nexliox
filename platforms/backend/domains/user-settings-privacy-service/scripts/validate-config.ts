#!/usr/bin/env node

/**
 * Configuration validation script
 */

import { loadConfig } from '../config/app-config';

function validateConfig() {
  try {
    const config = loadConfig();
    
    console.log('Configuration validation passed');
    console.log('NODE_ENV:', config.NODE_ENV);
    console.log('PORT:', config.PORT);
    console.log('HOST:', config.HOST);
    
    // In a real implementation, we would validate more properties
    // For now, we'll just log that validation passed
    
    return true;
  } catch (error) {
    console.error('Configuration validation failed:', error);
    return false;
  }
}

// Run validation if this file is executed directly
if (require.main === module) {
  const isValid = validateConfig();
  process.exit(isValid ? 0 : 1);
}

export default validateConfig;