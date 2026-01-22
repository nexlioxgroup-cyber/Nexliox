import { existsSync, readFileSync } from 'fs';
import { parse } from 'yaml';
import { OpenAPIV3 } from 'openapi-types';

describe('OpenAPI Contract Tests', () => {
  let openapiSpec: OpenAPIV3.Document;

  beforeAll(() => {
    const specPath = './api/openapi.yaml';
    expect(existsSync(specPath)).toBe(true);
    
    const specContent = readFileSync(specPath, 'utf8');
    openapiSpec = parse(specContent) as OpenAPIV3.Document;
  });

  it('should have valid OpenAPI specification', () => {
    expect(openapiSpec.openapi).toBe('3.1.0');
    expect(openapiSpec.info.title).toBe('User Settings & Privacy Service API');
    expect(openapiSpec.info.version).toBe('1.0.0');
  });

  it('should have required paths', () => {
    expect(openapiSpec.paths).toHaveProperty('/health');
    expect(openapiSpec.paths).toHaveProperty('/settings');
    expect(openapiSpec.paths).toHaveProperty('/settings/dsr/export');
    expect(openapiSpec.paths).toHaveProperty('/settings/dsr/delete');
    expect(openapiSpec.paths).toHaveProperty('/settings/oauth/link');
    expect(openapiSpec.paths).toHaveProperty('/settings/oauth/unlink');
  });

  it('should have security schemes', () => {
    expect(openapiSpec.components).toBeDefined();
    expect(openapiSpec.components?.securitySchemes).toBeDefined();
    expect(openapiSpec.components?.securitySchemes?.bearerAuth).toBeDefined();
  });

  it('should have required schemas', () => {
    expect(openapiSpec.components).toBeDefined();
    expect(openapiSpec.components?.schemas).toBeDefined();
    expect(openapiSpec.components?.schemas?.UserSettings).toBeDefined();
    expect(openapiSpec.components?.schemas?.UserSettingsUpdate).toBeDefined();
  });

  it('should have proper response codes for health endpoint', () => {
    const healthPath = openapiSpec.paths?.['/health'];
    expect(healthPath).toBeDefined();
    expect(healthPath?.get?.responses).toHaveProperty('200');
    expect(healthPath?.get?.responses).toHaveProperty('500');
  });

  it('should have proper security requirements for protected endpoints', () => {
    const settingsPath = openapiSpec.paths?.['/settings'];
    expect(settingsPath?.get?.security).toEqual([{ bearerAuth: [] }]);
    expect(settingsPath?.put?.security).toEqual([{ bearerAuth: [] }]);
  });
});