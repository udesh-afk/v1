# MAP-HMS Security Threat Model

**Version:** 1.0  
**Last Updated:** 2025-10-09  
**Compliance:** MASVS-L2, OWASP Top 10, GDPR/PHI

---

## 1. ASSET INVENTORY

### 1.1 Data Assets

| Asset | Classification | Sensitivity | Regulatory |
|-------|---------------|-------------|------------|
| Student Medical Notes | PHI | Critical | HIPAA-like |
| Guardian Contact Info | PII | High | GDPR |
| Student Biometric (Photo) | Biometric PII | High | GDPR |
| Authentication Tokens (JWT) | Credential | Critical | OWASP |
| Payment Information | Financial | Critical | PCI-DSS |
| Out-Pass History | Personal | Medium | Privacy |
| Attendance Records | Academic | Medium | Privacy |
| Hostel Room Assignments | Personal | Medium | Privacy |

### 1.2 Infrastructure Assets

| Asset | Description | Criticality |
|-------|-------------|-------------|
| Laravel API | Backend application | Critical |
| React Native Mobile Apps | Student/Staff apps | Critical |
| PostgreSQL Database | Primary data store | Critical |
| Redis Cache | Session/queue | High |
| S3 Storage | File uploads | High |
| SendGrid | Email delivery | Medium |
| MSG91 | SMS delivery | Medium |
| Razorpay | Payment gateway | Critical |

---

## 2. THREAT ACTORS

### 2.1 External Actors

| Actor | Motivation | Skill Level | Threats |
|-------|-----------|-------------|---------|
| Malicious Student | Unauthorized access, fake out-passes | Low-Medium | IDOR, Privilege escalation |
| External Attacker | Data breach, ransom | High | SQL injection, XSS, DDoS |
| Script Kiddie | Defacement, fame | Low | Automated vulnerability scanning |

### 2.2 Internal Actors

| Actor | Motivation | Skill Level | Threats |
|-------|-----------|-------------|---------|
| Malicious Staff | Unauthorized data access | Medium | Insider threat, PII leaks |
| Compromised Admin | Controlled account | N/A | Full system compromise |
| Negligent User | Accidental exposure | Low | Weak passwords, phishing |

---

## 3. ATTACK VECTORS & MITIGATIONS

### 3.1 Authentication & Authorization

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **Credential Stuffing** | Automated login attempts with leaked passwords | Account takeover | Rate limiting (5 attempts/5 min), MFA via OTP | ✅ Implemented |
| **Session Hijacking** | Stolen JWT tokens | Unauthorized access | Short token expiry (7 days), secure storage (Keychain), HTTPS only | ✅ Implemented |
| **Privilege Escalation** | Manipulating user role | Admin access | Policy-based authorization (Spatie), role checks in every endpoint | ✅ Implemented |
| **IDOR (Insecure Direct Object Reference)** | Accessing other tenant's data by changing IDs | Data leak | Global tenant scoping, policy checks | ✅ Implemented |

### 3.2 Data Protection

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **Medical Data Exposure** | API response includes unencrypted PHI | Privacy violation | Medical notes encrypted at rest (Laravel encryption) | ✅ Implemented |
| **PII Leakage in Logs** | Sensitive data logged to files | Compliance violation | PII redaction in AuditLogger, no OTP/tokens in logs | ✅ Implemented |
| **Screenshot of Sensitive Data** | User screenshots OTP/medical info | Social engineering | Screenshot blocking on sensitive screens (FLAG_SECURE) | ✅ Implemented |
| **Unencrypted Token Storage** | JWT stored in AsyncStorage (plaintext) | Token theft | SecureStorage (Keychain/Keystore) | ✅ Implemented |

### 3.3 Injection Attacks

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **SQL Injection** | Malicious SQL in user input | Database compromise | Eloquent ORM (parameterized queries), input validation | ✅ Implemented |
| **XSS (Cross-Site Scripting)** | Malicious JS in notice content | Session theft | Content Security Policy, React escaping, sanitize HTML | ⚠️ Partial (CSP needed) |
| **Command Injection** | Shell commands in file uploads | Server takeover | No shell commands, whitelist file types, AV scan | ✅ Implemented |

### 3.4 Business Logic Flaws

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **Double Payment Processing** | Duplicate webhook events | Financial loss | Webhook deduplication via `event_id` in `WEBHOOK_LOG` | ✅ Implemented |
| **Unauthorized Out-Pass Approval** | Bypassing Rector approval | Security breach | Multi-step workflow, step-up OTP for approvals | ✅ Implemented |
| **Mark-as-Paid Abuse** | Student marks own payment as paid | Revenue loss | Step-up OTP required, audit logging | ✅ Implemented |
| **Emergency Exit Abuse** | Fake emergency exits | Unauthorized exits | Auto-incident creation, Rector must convert within 24h | ✅ Implemented |

### 3.5 API Security

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **API Rate Limiting Bypass** | Distributed attacks | DDoS, brute force | Laravel throttle middleware (60/min), IP-based limits | ✅ Implemented |
| **Insecure File Upload** | Malicious file uploads (e.g., PHP shell) | Server compromise | Presigned S3 PUT only, MIME whitelist, size limits, AV scan | ✅ Implemented |
| **Mass Assignment** | Manipulating hidden fields (e.g., `is_admin`) | Privilege escalation | `$fillable` / `$guarded` in models, input validation | ✅ Implemented |

### 3.6 Mobile App Security

| Threat | Attack Vector | Impact | Mitigation | Status |
|--------|--------------|--------|-----------|--------|
| **Reverse Engineering** | Decompiling APK/IPA | Hardcoded secrets exposed | No secrets in source, obfuscation, ProGuard | ⚠️ Partial (obfuscation needed) |
| **Man-in-the-Middle (MITM)** | Intercepting API traffic | Data theft | HTTPS only, certificate pinning (deferred to post-v1) | ⚠️ Deferred |
| **Root/Jailbreak Detection** | Running on compromised devices | Token theft, tampering | Root detection library (optional) | ❌ Not implemented |

---

## 4. SECURITY CONTROLS MATRIX

| Control | Type | Coverage | Evidence |
|---------|------|----------|----------|
| **Encryption at Rest** | Technical | Medical notes, guardian data | `Student::$casts` with `encrypted:array` |
| **Encryption in Transit** | Technical | All API traffic | HTTPS enforced, TLS 1.2+ |
| **Audit Logging** | Detective | All sensitive actions | `AUDIT_LOG` table, 7-year retention |
| **Role-Based Access Control** | Technical | All endpoints | Spatie permissions, policy checks |
| **Global Tenant Scoping** | Technical | All queries | `TenantScoped` trait |
| **Input Validation** | Technical | All API endpoints | Laravel validation rules |
| **Rate Limiting** | Preventive | Authentication, API | Laravel throttle middleware |
| **Webhook Deduplication** | Preventive | Payment webhooks | `WEBHOOK_LOG` with unique `event_id` |
| **Step-Up OTP** | Preventive | High-risk actions | Rector approvals, mark-as-paid |
| **Screenshot Blocking** | Preventive | Sensitive screens | FLAG_SECURE (Android), notification (iOS) |

---

## 5. RESIDUAL RISKS

| Risk | Likelihood | Impact | Mitigation Plan | Target Date |
|------|-----------|--------|----------------|-------------|
| **Certificate Pinning Missing** | Medium | High | Implement in v1.1 | Post-v1 |
| **No Root Detection** | Low | Medium | Add root detection library | Post-v1 |
| **XSS in Rich Text** | Low | Medium | Implement CSP headers | Q1 2026 |
| **Code Obfuscation Missing** | Medium | Low | Add ProGuard/Hermes | Q1 2026 |
| **No WAF** | Low | High | Deploy Cloudflare WAF | Production |

---

## 6. INCIDENT RESPONSE

### 6.1 Data Breach Response

1. **Detection**: Monitor `AUDIT_LOG` for anomalies, Sentry alerts
2. **Containment**: Revoke affected tokens, disable compromised accounts
3. **Eradication**: Patch vulnerability, rotate secrets
4. **Recovery**: Restore from backup, notify affected users
5. **Lessons Learned**: Update threat model, add tests

### 6.2 Contact Points

- **Security Lead**: [TBD]
- **DPO (Data Protection Officer)**: [TBD]
- **Legal**: [TBD]

---

## 7. PENETRATION TESTING SCOPE

### 7.1 In-Scope

- API endpoints (authentication, authorization, IDOR)
- Mobile app (decompilation, storage, network)
- File upload (malicious files, directory traversal)
- Payment flow (webhook replay, double-spending)

### 7.2 Out-of-Scope

- Social engineering of real users
- Physical access to servers
- DDoS attacks (production)

---

## 8. COMPLIANCE CHECKLIST

### OWASP Top 10 2021

- [x] A01:2021 – Broken Access Control (Policies, RBAC)
- [x] A02:2021 – Cryptographic Failures (Encryption at rest/transit)
- [x] A03:2021 – Injection (ORM, validation)
- [x] A04:2021 – Insecure Design (Threat modeling)
- [x] A05:2021 – Security Misconfiguration (CSP partial, HTTPS)
- [x] A06:2021 – Vulnerable Components (Composer/NPM updates)
- [x] A07:2021 – Identification & Authentication Failures (OTP, rate limiting)
- [ ] A08:2021 – Software & Data Integrity Failures (Webhook signatures ✅, SRI pending)
- [x] A09:2021 – Security Logging & Monitoring (AUDIT_LOG, Sentry)
- [x] A10:2021 – Server-Side Request Forgery (Not applicable)

### MASVS-L2

- [x] V2: Data Storage (SecureStorage, encrypted fields)
- [ ] V3: Cryptography (Certificate pinning deferred)
- [x] V4: Authentication (OTP, step-up)
- [x] V5: Network Communication (HTTPS only)
- [x] V6: Platform Interaction (Screenshot blocking)
- [ ] V7: Code Quality (Obfuscation deferred)
- [x] V8: Resiliency (Root detection deferred)

---

## 9. SECURITY TRAINING

### Required for All Developers

1. OWASP Top 10 awareness
2. Secure coding practices (input validation, parameterized queries)
3. Laravel security features (policies, validation, Eloquent)
4. Mobile security basics (SecureStorage, HTTPS)

### Required for DevOps

1. Secrets management (never commit `.env`)
2. S3 bucket policies (private by default)
3. Database backups (encrypted at rest)
4. SSL/TLS configuration

---

## 10. CHANGELOG

| Date | Version | Changes |
|------|---------|---------|
| 2025-10-09 | 1.0 | Initial threat model created |

---

**Reviewed By:** MAP Co-Pilot  
**Next Review Date:** 2026-01-09 (Quarterly)


