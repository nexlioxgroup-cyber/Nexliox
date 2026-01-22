export interface ChaosScenario {
  id: string;
  name: string;
  description: string;
  targetType: 'database' | 'network' | 'cpu' | 'memory' | 'service';
  duration: number; // in seconds
  intensity: number; // 1-100%
  schedule?: string; // cron expression
}

export interface ChaosResult {
  scenarioId: string;
  startTime: number;
  endTime: number;
  success: boolean;
  metrics: {
    latencyIncrease: number;
    errorRateIncrease: number;
    throughputDrop: number;
  };
  observations: string[];
}

export class ChaosEngineeringService {
  private scenarios: Map<string, ChaosScenario>;
  private isActive: boolean;
  private results: ChaosResult[];

  constructor() {
    this.scenarios = new Map();
    this.isActive = false;
    this.results = [];
    this.initializeDefaultScenarios();
  }

  private initializeDefaultScenarios(): void {
    // Database latency injection
    this.scenarios.set('db-latency', {
      id: 'db-latency',
      name: 'Database Latency Injection',
      description: 'Inject artificial latency into database queries',
      targetType: 'database',
      duration: 60,
      intensity: 50
    });

    // Network packet loss
    this.scenarios.set('network-loss', {
      id: 'network-loss',
      name: 'Network Packet Loss',
      description: 'Simulate network packet loss between services',
      targetType: 'network',
      duration: 30,
      intensity: 25
    });

    // CPU stress
    this.scenarios.set('cpu-stress', {
      id: 'cpu-stress',
      name: 'CPU Stress Test',
      description: 'Consume CPU resources to simulate high load',
      targetType: 'cpu',
      duration: 45,
      intensity: 75
    });

    // Memory pressure
    this.scenarios.set('memory-pressure', {
      id: 'memory-pressure',
      name: 'Memory Pressure Test',
      description: 'Allocate large amounts of memory to simulate memory pressure',
      targetType: 'memory',
      duration: 60,
      intensity: 80
    });
  }

  async runScenario(scenarioId: string): Promise<ChaosResult> {
    const scenario = this.scenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    console.log(`Running chaos scenario: ${scenario.name}`);

    const startTime = Date.now();
    const observations: string[] = [];
    let success = true;

    try {
      // In a real implementation, this would actually inject chaos
      // For now, we'll simulate the effects
      await this.simulateChaos(scenario, observations);
    } catch (error: any) {
      console.error(`Chaos scenario ${scenario.name} failed:`, error);
      success = false;
      observations.push(`Error: ${error.message}`);
    }

    const endTime = Date.now();
    
    // Generate mock metrics
    const metrics = this.generateMockMetrics(scenario);

    const result: ChaosResult = {
      scenarioId: scenario.id,
      startTime,
      endTime,
      success,
      metrics,
      observations
    };

    this.results.push(result);
    
    console.log(`Chaos scenario ${scenario.name} completed. Success: ${success}`);
    
    return result;
  }

  private async simulateChaos(scenario: ChaosScenario, observations: string[]): Promise<void> {
    observations.push(`Started simulation of ${scenario.name}`);
    
    // Simulate the chaos effect for the specified duration
    await new Promise(resolve => setTimeout(resolve, scenario.duration * 1000));
    
    observations.push(`Completed simulation of ${scenario.name}`);
  }

  private generateMockMetrics(scenario: ChaosScenario): ChaosResult['metrics'] {
    // Generate realistic mock metrics based on the scenario
    const baseLatency = Math.random() * 50; // 0-50ms
    const baseErrorRate = Math.random() * 0.01; // 0-1%
    const baseThroughput = 1000 + Math.random() * 1000; // 1000-2000 req/sec
    
    // Adjust metrics based on scenario intensity
    const latencyIncrease = baseLatency * (scenario.intensity / 100) * 2;
    const errorRateIncrease = baseErrorRate * (scenario.intensity / 100) * 5;
    const throughputDrop = baseThroughput * (scenario.intensity / 100) * 0.3;
    
    return {
      latencyIncrease,
      errorRateIncrease,
      throughputDrop
    };
  }

  async scheduleScenario(scenarioId: string, cronExpression: string): Promise<void> {
    const scenario = this.scenarios.get(scenarioId);
    if (!scenario) {
      throw new Error(`Scenario ${scenarioId} not found`);
    }

    // Update the scenario with the schedule
    scenario.schedule = cronExpression;
    this.scenarios.set(scenarioId, scenario);
    
    console.log(`Scheduled scenario ${scenario.name} with cron: ${cronExpression}`);
  }

  getScenario(scenarioId: string): ChaosScenario | undefined {
    return this.scenarios.get(scenarioId);
  }

  getAllScenarios(): ChaosScenario[] {
    return Array.from(this.scenarios.values());
  }

  getRecentResults(limit: number = 10): ChaosResult[] {
    return this.results.slice(-limit);
  }

  async generateReport(): Promise<string> {
    const recentResults = this.getRecentResults(20);
    
    let report = `Chaos Engineering Report\n`;
    report += `======================\n\n`;
    report += `Total Scenarios Run: ${recentResults.length}\n`;
    report += `Successful Runs: ${recentResults.filter(r => r.success).length}\n`;
    report += `Failed Runs: ${recentResults.filter(r => !r.success).length}\n\n`;
    
    report += `Recent Results:\n`;
    for (const result of recentResults) {
      const scenario = this.scenarios.get(result.scenarioId);
      report += `- ${scenario?.name || result.scenarioId}: ${result.success ? 'SUCCESS' : 'FAILED'}\n`;
      report += `  Duration: ${(result.endTime - result.startTime) / 1000}s\n`;
      report += `  Latency Increase: ${result.metrics.latencyIncrease.toFixed(2)}ms\n`;
      report += `  Error Rate Increase: ${(result.metrics.errorRateIncrease * 100).toFixed(2)}%\n`;
      report += `  Throughput Drop: ${result.metrics.throughputDrop.toFixed(2)} req/sec\n`;
      report += `  Observations: ${result.observations.join(', ')}\n\n`;
    }
    
    return report;
  }
}