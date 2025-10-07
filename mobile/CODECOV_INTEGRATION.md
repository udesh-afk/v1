# Codecov Integration Guide

## Overview

This guide explains how to set up and use Codecov for test coverage reporting in the Hostel Management Mobile App.

## What is Codecov?

Codecov is a code coverage tool that provides:
- **Visual coverage reports** with line-by-line analysis
- **Coverage trends** over time
- **Pull request integration** with coverage requirements
- **Team collaboration** features for code quality

## Setup Instructions

### 1. Sign Up for Codecov

1. **Visit** [codecov.io](https://codecov.io) and sign up
2. **Connect** your GitHub repository
3. **Get your repository token** from Codecov dashboard

### 2. Configure Repository Secrets

Add the Codecov token to your GitHub repository:

1. **Go to** Repository Settings → Secrets and variables → Actions
2. **Add** `CODECOV_TOKEN` with your repository token value

### 3. Project Configuration

The project is already configured with:

#### Jest Coverage Configuration
```javascript
// jest.config.js
module.exports = {
  // ... existing config
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: [
    'text',
    'lcov',
    'html',
    'json-summary'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
};
```

#### Package.json Scripts
```json
{
  "scripts": {
    "test": "jest",
    "test:coverage": "jest --coverage",
    "test:coverage:ci": "jest --coverage --coverageReporters=lcov --watchAll=false",
    "coverage": "jest --coverage && open coverage/lcov-report/index.html"
  }
}
```

### 4. GitHub Actions Workflow

The CI/CD pipeline automatically:
- ✅ Runs unit tests
- ✅ Generates coverage reports
- ✅ Uploads results to Codecov
- ✅ Provides coverage badges

## Usage Instructions

### Run Coverage Locally

```bash
# Generate coverage report
npm run test:coverage

# View coverage in browser
npm run coverage

# Generate CI-compatible coverage
npm run test:coverage:ci
```

### Coverage Report Contents

The coverage report includes:

#### 📊 **Coverage Summary**
- **Statements**: Code statements executed
- **Branches**: Conditional branches covered
- **Functions**: Functions called during tests
- **Lines**: Source code lines tested

#### 📁 **Report Files Generated**
```
coverage/
├── lcov-report/          # HTML report (open index.html)
│   └── index.html
├── coverage-final.json   # Detailed coverage data
├── lcov.info            # LCOV format for CI
└── clover.xml           # Alternative XML format
```

### Coverage Thresholds

Current thresholds (70% for all metrics):
- **Statements**: 70%
- **Branches**: 70%
- **Functions**: 70%
- **Lines**: 70%

*Note: These are aspirational targets. Adjust based on your team's goals.*

## Interpreting Results

### Coverage Reports

#### 1. **HTML Report** (`coverage/lcov-report/index.html`)
- **Visual line-by-line** coverage
- **Color-coded** coverage status
- **File-by-file** breakdown
- **Branch coverage** details

#### 2. **Console Output**
```bash
========================== Coverage Summary ==========================
Statements   : 75.23% ( 1547/2056 )
Branches     : 68.45% ( 456/666 )
Functions    : 72.18% ( 289/400 )
Lines        : 74.89% ( 1432/1912 )
===================================================================
```

#### 3. **Codecov Dashboard**
- **Trends** over time
- **PR coverage** comparisons
- **Team coverage** statistics
- **File-specific** analysis

### Coverage Status Indicators

| Color | Meaning | Status |
|-------|---------|---------|
| 🟢 | High Coverage | > 80% |
| 🟡 | Medium Coverage | 50-80% |
| 🔴 | Low Coverage | < 50% |
| ⚪ | No Coverage | Untested |

## Improving Coverage

### Strategies for Better Coverage

#### 1. **Unit Test Enhancement**
```typescript
// Add more test scenarios
it('should handle edge cases', async () => {
  // Test null/undefined inputs
  // Test error conditions
  // Test boundary values
});
```

#### 2. **Integration Test Coverage**
```typescript
// Test component interactions
it('should integrate with other components', async () => {
  // Test real user workflows
  // Test data flow between components
});
```

#### 3. **Error Scenario Testing**
```typescript
// Test error handling
it('should handle API failures gracefully', async () => {
  mockApi.mockRejectedValue(new Error('Network error'));
  // Verify error UI/behavior
});
```

### Coverage Improvement Techniques

#### 1. **Identify Uncovered Code**
```bash
# Run coverage and check HTML report
npm run coverage

# Look for red lines in HTML report
# Focus on untested branches and functions
```

#### 2. **Add Missing Tests**
```typescript
// For uncovered functions
describe('uncoveredFunction', () => {
  it('should handle all scenarios', () => {
    // Test all code paths
  });
});
```

#### 3. **Improve Test Quality**
```typescript
// Use better assertions
expect(result).toEqual(expectedValue);

// Test error cases
await expect(asyncFn()).rejects.toThrow();

// Test edge cases
const edgeCases = [null, undefined, '', 0, -1];
```

## CI/CD Integration

### GitHub Actions Workflow

The workflow automatically:
- ✅ **Runs tests** on every push/PR
- ✅ **Generates coverage** reports
- ✅ **Uploads to Codecov** for analysis
- ✅ **Provides coverage badges** for README

### Coverage Badges

Add these badges to your README:

```markdown
[![Tests](https://img.shields.io/badge/tests-passing-brightgreen.svg)](#)
[![Coverage](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO/branch/main/graph/badge.svg)](https://codecov.io/gh/YOUR_USERNAME/YOUR_REPO)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](#)
```

### Pull Request Integration

Codecov provides:
- **Coverage diff** for PRs
- **Coverage requirements** enforcement
- **Comment integration** with GitHub PRs
- **Historical trends** analysis

## Troubleshooting

### Common Issues

#### 1. **Coverage Not Generating**
```bash
# Check if tests are running
npm test

# Verify coverage configuration
cat jest.config.js

# Check coverage directory exists
ls -la coverage/
```

#### 2. **Codecov Upload Failing**
```bash
# Check token configuration
echo $CODECOV_TOKEN

# Test manual upload
npx codecov --token=YOUR_TOKEN --file=coverage/lcov.info

# Verify file exists
ls -la coverage/lcov.info
```

#### 3. **Low Coverage Numbers**
```bash
# Check which files are uncovered
npm run coverage

# Focus on critical files first
# Add tests for uncovered functions
```

### Debug Commands

```bash
# Run tests with coverage in verbose mode
npm run test:coverage -- --verbose

# Check specific file coverage
npm run test:coverage -- --testPathPattern=PaymentScreen

# Generate coverage for specific tests
npm run test:coverage __tests__/services/RazorpayService.test.tsx
```

## Maintenance

### Regular Tasks

1. **Monitor coverage trends** in Codecov dashboard
2. **Update thresholds** as codebase grows
3. **Review coverage reports** regularly
4. **Address coverage gaps** in sprint planning

### Best Practices

1. **Set realistic thresholds** based on project needs
2. **Focus on critical paths** first
3. **Use coverage as a guide**, not a strict requirement
4. **Balance coverage with test maintainability**

---

## 🚀 **Next Steps**

1. **Set up Codecov account** and connect repository
2. **Run initial coverage** to establish baseline
3. **Set coverage goals** for the team
4. **Monitor and improve** coverage over time

The coverage integration is now ready for comprehensive code quality monitoring and team collaboration on test coverage improvements.
