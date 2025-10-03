## Description
Brief description of the changes made in this PR.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Code refactoring
- [ ] Performance improvement
- [ ] Security enhancement

## Related Issues
Fixes #(issue number)
Closes #(issue number)
Related to #(issue number)

## Testing
### Test Coverage
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

### Test Results
```bash
# API Tests
vendor/bin/pest

# Mobile Tests
npm test

# All tests passing: [ ] Yes [ ] No
```

## Security
### Multi-Tenancy
- [ ] Tenant isolation maintained
- [ ] Global scopes properly implemented
- [ ] Policy authorization checks added
- [ ] Tenant-scoped queries verified

### Authorization
- [ ] Proper authorization policies implemented
- [ ] Role-based access control maintained
- [ ] Permission checks added where needed
- [ ] Security boundaries respected

### Data Protection
- [ ] Input validation implemented
- [ ] Output sanitization applied
- [ ] Sensitive data properly handled
- [ ] Audit logging added for sensitive operations

## Code Quality
### Standards Compliance
- [ ] Code follows PSR-12 standards (PHP)
- [ ] Code follows ESLint configuration (TypeScript)
- [ ] Code formatted with Pint/Prettier
- [ ] Static analysis passes (PHPStan/TypeScript)

### Code Review Checklist
- [ ] Code is readable and well-commented
- [ ] No code duplication
- [ ] Error handling is appropriate
- [ ] Performance considerations addressed

## Documentation
### Code Documentation
- [ ] PHPDoc comments added for new methods
- [ ] TypeScript JSDoc comments added
- [ ] Inline comments explain complex logic
- [ ] @tenant-scope annotations added where applicable

### User Documentation
- [ ] README updated if needed
- [ ] API documentation updated
- [ ] User guides updated
- [ ] Changelog updated

### Knowledge Base
- [ ] FAQ updated if applicable
- [ ] Troubleshooting guide updated
- [ ] Architecture docs updated if needed

## Database Changes
### Migrations
- [ ] New migrations added
- [ ] Migration rollback tested
- [ ] Database indexes added for performance
- [ ] Foreign key constraints properly defined

### Data Integrity
- [ ] Tenant isolation enforced at DB level
- [ ] Data validation rules implemented
- [ ] Backup/restore procedures considered

## Feature Flags
### New Features
- [ ] Feature flags implemented for new functionality
- [ ] Feature flags documented in code
- [ ] Environment configuration updated
- [ ] Feature flag usage tested

### Existing Features
- [ ] Feature flag usage maintained
- [ ] No breaking changes to existing flags

## Performance
### API Performance
- [ ] Database queries optimized
- [ ] N+1 query issues prevented
- [ ] Caching implemented where appropriate
- [ ] Response times acceptable

### Mobile Performance
- [ ] Bundle size impact considered
- [ ] Memory usage optimized
- [ ] Network requests minimized
- [ ] Offline functionality maintained

## Deployment Considerations
### Environment Variables
- [ ] New environment variables documented
- [ ] Default values provided
- [ ] Configuration examples updated

### Dependencies
- [ ] New dependencies justified
- [ ] Dependency versions pinned
- [ ] Security vulnerabilities checked
- [ ] License compatibility verified

### Rollback Plan
- [ ] Rollback procedures documented
- [ ] Database rollback tested
- [ ] Feature flag rollback plan ready

## Monitoring & Observability
### Logging
- [ ] Appropriate logging added
- [ ] Log levels set correctly
- [ ] Sensitive data not logged
- [ ] Audit trail maintained

### Metrics
- [ ] Business metrics updated
- [ ] Performance metrics added
- [ ] Error tracking configured
- [ ] Monitoring alerts updated

## Checklist
- [ ] All tests passing
- [ ] Code review completed
- [ ] Security review completed
- [ ] Documentation updated
- [ ] Performance impact assessed
- [ ] Breaking changes documented
- [ ] Migration procedures tested
- [ ] Feature flags configured
- [ ] Monitoring updated

## Screenshots
If applicable, add screenshots to help explain your changes.

## Additional Notes
Any additional information, context, or considerations for reviewers.
