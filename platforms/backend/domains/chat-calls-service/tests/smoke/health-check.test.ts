import { spawn, ChildProcess } from 'child_process';

describe('Smoke Tests', () => {
  let serverProcess: ChildProcess;

  beforeAll(async () => {
    // Start the server using node directly instead of npm for better cross-platform compatibility
    serverProcess = spawn('node', ['-r', 'ts-node/register', 'src/main.ts'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        PORT: '3003',
        NODE_ENV: 'test',
        DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
        JWT_SECRET: 'test-secret-key-for-testing-purposes-only',
        REDIS_URL: 'redis://localhost:6379' // Use default Redis URL
      }
    });

    // Capture stdout and stderr for debugging
    serverProcess.stdout?.on('data', (data) => {
      console.log(`stdout: ${data}`);
    });

    serverProcess.stderr?.on('data', (data) => {
      console.error(`stderr: ${data}`);
    });

    // Wait for server to start with a more reliable approach
    let attempts = 0;
    const maxAttempts = 30;
    const delay = 1000;
    
    while (attempts < maxAttempts) {
      try {
        await new Promise(resolve => setTimeout(resolve, delay));
        const response = await fetch('http://localhost:3003/health');
        if (response.ok) {
          break;
        }
      } catch (error) {
        attempts++;
        if (attempts >= maxAttempts) {
          throw new Error('Server failed to start within timeout period');
        }
      }
    }
  }, 30000);

  afterAll(async () => {
    // Kill the server process gracefully
    if (serverProcess) {
      serverProcess.kill('SIGTERM');
      // Wait a bit for graceful shutdown
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Force kill if still running
      if (!serverProcess.killed) {
        serverProcess.kill('SIGKILL');
      }
    }
  });

  it('should pass health check', async () => {
    const response = await fetch('http://localhost:3003/health');
    expect(response.status).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('status', 'ok');
  });

  it('should have correct service name in health check', async () => {
    const response = await fetch('http://localhost:3003/health');
    expect(response.status).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('service', 'chat-calls');
  });
});