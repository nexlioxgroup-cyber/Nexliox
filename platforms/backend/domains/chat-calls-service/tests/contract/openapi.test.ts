import { existsSync, readFileSync } from 'fs';
import { parse } from 'yaml';

describe('OpenAPI Contract Tests', () => {
  let openapiSpec: any;

  beforeAll(() => {
    const specPath = './api/openapi.yaml';
    expect(existsSync(specPath)).toBe(true);
    
    const specContent = readFileSync(specPath, 'utf8');
    openapiSpec = parse(specContent) as any;
  });

  it('should have valid OpenAPI specification', () => {
    expect(openapiSpec.openapi).toBe('3.1.0');
    expect(openapiSpec.info.title).toBe('Nexliox Chat & Calls Service');
    expect(openapiSpec.info.version).toBe('1.0.0');
  });

  it('should have required paths', () => {
    expect(openapiSpec.paths).toHaveProperty('/health');
    expect(openapiSpec.paths).toHaveProperty('/conversations');
    expect(openapiSpec.paths).toHaveProperty('/conversations/{id}');
    expect(openapiSpec.paths).toHaveProperty('/conversations/{id}/members');
    expect(openapiSpec.paths).toHaveProperty('/conversations/{id}/messages');
    expect(openapiSpec.paths).toHaveProperty('/messages/{id}');
    expect(openapiSpec.paths).toHaveProperty('/messages/{id}/status');
    expect(openapiSpec.paths).toHaveProperty('/calls/{conversationId}/start');
    expect(openapiSpec.paths).toHaveProperty('/calls/{id}');
    expect(openapiSpec.paths).toHaveProperty('/presence/{userId}');
    expect(openapiSpec.paths).toHaveProperty('/devices');
    expect(openapiSpec.paths).toHaveProperty('/notifications/device-tokens');
    expect(openapiSpec.paths).toHaveProperty('/webrtc/offer');
  });

  it('should have security schemes', () => {
    expect(openapiSpec.components).toBeDefined();
    expect(openapiSpec.components?.securitySchemes).toBeDefined();
    expect(openapiSpec.components?.securitySchemes?.bearerAuth).toBeDefined();
  });
});