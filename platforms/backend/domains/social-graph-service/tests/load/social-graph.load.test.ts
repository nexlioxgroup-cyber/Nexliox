// Load test scenario for k6
// This file is meant to be run with k6, not Jest

export const options = {
  stages: [
    { duration: '30s', target: 100 }, // Ramp up to 100 users over 30 seconds
    { duration: '1m', target: 100 },  // Stay at 100 users for 1 minute
    { duration: '30s', target: 0 },   // Ramp down to 0 users over 30 seconds
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.01'],   // Error rate should be less than 1%
  },
};

export default function () {
  // In a real k6 test, we would import k6 modules and make HTTP requests
  // This is just a placeholder to show the structure
  console.log('Load test scenario for Social Graph Service');
}