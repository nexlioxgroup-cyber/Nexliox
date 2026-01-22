#!/usr/bin/env node

/**
 * Build validation script
 */

import { existsSync } from 'fs';
import { join } from 'path';

function validateBuild() {
  console.log('Validating build...');
  
  // Check if dist directory exists
  const distPath = join(__dirname, '..');
  if (!existsSync(distPath)) {
    console.error('❌ Dist directory not found');
    return false;
  }
  
  console.log('✅ Dist directory exists');
  
  // Check if main.js exists
  const mainJsPath = join(distPath, 'main.js');
  if (!existsSync(mainJsPath)) {
    console.error('❌ main.js not found in dist directory');
    return false;
  }
  
  console.log('✅ main.js exists');
  
  // Check if domain models are compiled
  const domainPath = join(distPath, 'domain');
  if (!existsSync(domainPath)) {
    console.error('❌ Domain models not compiled');
    return false;
  }
  
  console.log('✅ Domain models compiled');
  
  // Check if application services are compiled
  const applicationPath = join(distPath, 'application');
  if (!existsSync(applicationPath)) {
    console.error('❌ Application services not compiled');
    return false;
  }
  
  console.log('✅ Application services compiled');
  
  // Check if infrastructure is compiled
  const infrastructurePath = join(distPath, 'infrastructure');
  if (!existsSync(infrastructurePath)) {
    console.error('❌ Infrastructure not compiled');
    return false;
  }
  
  console.log('✅ Infrastructure compiled');
  
  // Check if presentation layer is compiled
  const presentationPath = join(distPath, 'presentation');
  if (!existsSync(presentationPath)) {
    console.error('❌ Presentation layer not compiled');
    return false;
  }
  
  console.log('✅ Presentation layer compiled');
  
  console.log('🎉 Build validation successful!');
  return true;
}

// Run validation if this file is executed directly
if (require.main === module) {
  const isValid = validateBuild();
  process.exit(isValid ? 0 : 1);
}

export default validateBuild;