import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 100 }, // Ramp up to 100 users over 30 seconds
    { duration: '1m', target: 100 },  // Stay at 100 users for 1 minute
    { duration: '30s', target: 0 },   // Ramp down to 0 users over 30 seconds
  ],
  thresholds: {
    errors: ['rate<0.1'], // Error rate should be less than 10%
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
  },
};

const BASE_URL = __ENV.TEST_BASE_URL || 'http://localhost:3000';

export default function () {
  // Test story upload initialization
  const uploadPayload = JSON.stringify({
    type: 'image',
    size: 1024000,
    mimeType: 'image/jpeg'
  });

  const uploadParams = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const uploadRes = http.post(`${BASE_URL}/stories/upload-init`, uploadPayload, uploadParams);
  check(uploadRes, {
    'upload init status is 200': (r: any) => r.status === 200,
  }) || errorRate.add(1);

  // Test story timeline retrieval
  const timelineRes = http.get(`${BASE_URL}/stories/user123/timeline`);
  check(timelineRes, {
    'timeline status is 200': (r: any) => r.status === 200,
  }) || errorRate.add(1);

  // Test draft creation
  const draftPayload = JSON.stringify({
    spec: {
      content: 'Test draft content',
      elements: []
    }
  });

  const draftRes = http.post(`${BASE_URL}/editor/drafts`, draftPayload, uploadParams);
  check(draftRes, {
    'draft creation status is 201': (r: any) => r.status === 201,
  }) || errorRate.add(1);

  // Test asset upload initialization
  const assetPayload = JSON.stringify({
    type: 'image',
    size: 512000,
    mimeType: 'image/png'
  });

  const assetRes = http.post(`${BASE_URL}/editor/assets/upload-init`, assetPayload, uploadParams);
  check(assetRes, {
    'asset upload init status is 200': (r: any) => r.status === 200,
  }) || errorRate.add(1);

  sleep(1);
}

export function handleSummary(data: any) {
  return {
    'stdout': JSON.stringify(data),
    'load-test-results.json': JSON.stringify(data),
  };
}