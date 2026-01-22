import { existsSync } from 'fs';
import { resolve } from 'path';

// Test paths
const testPaths = [
  '.',
  'src',
  'src/application',
  'src/domain',
  'src/infrastructure',
  'src/presentation',
  'src/background-jobs',
  'package.json',
  'tsconfig.json',
  'Dockerfile',
  'README.md'
];

console.log('Current working directory:', process.cwd());
console.log('Script directory:', __dirname);
console.log('Project root:', resolve(__dirname, '..'));
console.log('\nPath Resolution Test:');

for (const path of testPaths) {
  const fullPath = resolve(__dirname, '..', path);
  const exists = existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${path}: ${exists ? 'Found' : 'Missing'} (${fullPath})`);
}

// Test with correct project root
console.log('\nCorrected Path Resolution Test:');
const projectRoot = process.cwd();
for (const path of testPaths) {
  const fullPath = resolve(projectRoot, path);
  const exists = existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${path}: ${exists ? 'Found' : 'Missing'} (${fullPath})`);
}