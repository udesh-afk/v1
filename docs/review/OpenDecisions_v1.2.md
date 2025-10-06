# OpenDecisions_v1.2.md

**Generated:** 2025-10-06T12:15:47+05:30

## Open Architectural Decisions

### OD-001: Ticket Module Implementation

**Context:** Tickets are defined in PRD/ERD but not yet implemented in codebase

**Options:**
- Implement full CRUD with comments
- Defer to v1.1 post-launch
- Merge with Checklists for simpler model

**Status:** open

### OD-002: Payment S3 Mode vs Razorpay Orders

**Context:** PRD specifies S3 mode (non-financial) but also mentions Razorpay Orders

**Options:**
- Implement S3 mode only (mark-as-paid with evidence)
- Implement Razorpay Orders with webhook reconciliation
- Hybrid: both modes with tenant toggle

**Status:** open

### OD-003: Step-up OTP Implementation

**Context:** SecurityPlan requires step-up OTP for sensitive actions

**Options:**
- Implement as middleware with SMS OTP
- Use password re-confirmation
- Defer to v1.1

**Status:** open

