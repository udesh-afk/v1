# UAT Triaging Guide v1.3

**Purpose:** Guide for triaging and managing UAT defects and issues during the testing phase.

---

## 🏷️ GitHub Labels

### **Primary Labels**
- **`bug`** - Confirmed defect
- **`uat`** - UAT-related issue
- **`enhancement`** - Feature request or improvement
- **`documentation`** - Documentation issue

### **Severity Labels**
- **`severity:S1`** - Blocker (prevents core functionality)
- **`severity:S2`** - Major (significant impact on workflow)
- **`severity:S3`** - Minor (small impact, workaround available)
- **`severity:S4`** - Nit (cosmetic or very minor issue)

### **Module Labels**
- **`module:authentication`** - Login, roles, permissions
- **`module:dashboard`** - Dashboard widgets and KPIs
- **`module:students`** - Student and room management
- **`module:outpass`** - Out-pass approval workflows
- **`module:attendance`** - Attendance marking and sessions
- **`module:checklists`** - Checklist management and review
- **`module:tickets`** - Ticket tracking and resolution
- **`module:notices`** - Notice management
- **`module:gate`** - Gate operations and visitors
- **`module:reports`** - Exports and reporting
- **`module:security`** - Access control and security
- **`module:performance`** - Performance and optimization

---

## 📋 Triage Process

### **Daily Triage (15 minutes)**

#### **1. Review New Issues (5 minutes)**
- Check GitHub Issues for new UAT bug reports
- Verify issue template completion
- Assign appropriate labels

#### **2. Severity Assessment (5 minutes)**
- **S1 (Blocker):** Immediately assign and notify team
- **S2 (Major):** Assign within 24 hours
- **S3/S4 (Minor/Nit):** Queue for post-UAT resolution

#### **3. Assignment & Tracking (5 minutes)**
- Assign issues to appropriate team members
- Update `UAT_Tracking_v1.3.csv` with GitHub issue IDs
- Set milestone and due dates

### **Issue Classification**

#### **S1 - Blocker**
- **Criteria:** Prevents core functionality or blocks UAT progress
- **Examples:** Login failures, dashboard crashes, data corruption
- **Response Time:** Same day
- **Resolution:** Hotfix or workaround within 24 hours

#### **S2 - Major**
- **Criteria:** Significant impact on workflow but workaround exists
- **Examples:** Missing data, incorrect calculations, UI issues
- **Response Time:** Within 2 business days
- **Resolution:** Fix in next release cycle

#### **S3 - Minor**
- **Criteria:** Small impact with clear workaround
- **Examples:** Minor UI inconsistencies, non-critical features
- **Response Time:** After UAT completion
- **Resolution:** Include in next major release

#### **S4 - Nit**
- **Criteria:** Cosmetic or very minor issues
- **Examples:** Text formatting, color adjustments
- **Response Time:** After UAT completion
- **Resolution:** Include in maintenance release

---

## 🔄 Workflow

### **Issue Lifecycle**

1. **Created** → Issue reported via GitHub template
2. **Triage** → Severity and labels assigned
3. **Assigned** → Developer/team member assigned
4. **In Progress** → Work has begun
5. **Review** → Code review and testing
6. **Resolved** → Fix implemented and tested
7. **Closed** → UAT confirmation received

### **Daily Standup Updates**

#### **For Each Issue:**
- **Status:** Current state (Created/Triage/Assigned/In Progress/Review/Resolved/Closed)
- **Blockers:** Any impediments
- **ETA:** Expected resolution time
- **Impact:** Effect on UAT progress

---

## 📊 Tracking & Reporting

### **CSV Updates**
- **GitHub Issue ID** → Link to `UAT_Tracking_v1.3.csv`
- **Status** → Update test result (Pass/Fail/Blocked)
- **Defect ID** → Reference GitHub issue number
- **Severity** → S1/S2/S3/S4 classification

### **Daily Reports**
- **New Issues:** Count by severity
- **Resolved Issues:** Count by severity
- **Open Issues:** Count by severity and module
- **UAT Progress:** Test completion percentage

### **Weekly Summary**
- **Overall UAT Progress**
- **Critical Issues Status**
- **Risk Assessment**
- **Recommendations**

---

## 🚨 Escalation

### **S1 Issues**
- **Immediate:** Notify team lead and stakeholders
- **Communication:** Slack/email alert with issue link
- **Resolution:** Same-day hotfix or workaround
- **Follow-up:** Daily check-ins until resolved

### **S2 Issues**
- **Timeline:** 24-hour response, 2-day resolution
- **Communication:** Daily standup updates
- **Impact:** May affect UAT completion timeline

### **S3/S4 Issues**
- **Documentation:** Clear workaround instructions
- **Timeline:** Post-UAT resolution
- **Impact:** Minimal impact on UAT progress

---

## 📞 Communication

### **Internal Team**
- **Daily Standup:** Issue status and blockers
- **Slack Channel:** #map-hms-uat for real-time updates
- **Email Alerts:** S1 issues only

### **Stakeholders**
- **Daily Summary:** Progress and critical issues
- **Weekly Report:** Comprehensive status update
- **Milestone Updates:** Major progress or blockers

---

## 🔧 Tools & Resources

### **Issue Management**
- **GitHub Issues** - Primary tracking system
- **UAT_Tracking_v1.3.csv** - Test result tracking
- **Slack #map-hms-uat** - Real-time communication

### **Documentation**
- **UAT_Checklist_v1.3.md** - Test scenarios
- **UAT_Readiness_v1.3.md** - Overall status
- **CHANGELOG_v1.3-uat.md** - Release notes

### **Commands**
```bash
# Reset demo environment
make uat-refresh

# Check system health
make uat-health

# Open UAT panels
make uat-open
```

---

## ✅ Success Metrics

### **UAT Completion**
- **Test Coverage:** 100% of P1/P0 tests completed
- **Defect Resolution:** All S1/S2 issues resolved
- **Stakeholder Sign-off:** Formal approval received

### **Quality Metrics**
- **Issue Response Time:** S1 < 4 hours, S2 < 24 hours
- **Resolution Time:** S1 < 24 hours, S2 < 48 hours
- **Test Pass Rate:** > 95% for critical paths

---

**This guide ensures efficient triage and resolution of UAT issues while maintaining clear communication and tracking throughout the testing phase.**
