@echo off
REM Test coverage script for Events & Scheduling Service

echo Running test coverage analysis...

REM Run all tests with coverage
npm run test:coverage

echo Coverage analysis complete.
echo Check the coverage/lcov-report/index.html file for detailed results.