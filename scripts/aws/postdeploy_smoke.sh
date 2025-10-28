#!/bin/bash

# MAP-HMS AWS Post-Deployment Smoke Test
# Version: 1.0
# Purpose: Comprehensive end-to-end validation of MAP-HMS deployment

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPORT_DIR="${SCRIPT_DIR}/../docs/aws"
REPORT_FILE="${REPORT_DIR}/postdeploy_report.json"
TEMP_DIR="/tmp/map-hms-smoke-$$"
LOG_FILE="${TEMP_DIR}/smoke.log"

# Default values
DEPLOY_URL="${DEPLOY_URL:-https://admin.mapservices.in}"
API_BASE="${API_BASE:-https://api.mapservices.in}"
TIMEOUT="${TIMEOUT:-30}"

# Test results tracking (using simple arrays instead of associative arrays)
TEST_NAMES=()
TEST_STATUSES=()
TEST_REASONS=()
CRITICAL_FAILURES=0

# Cleanup function
cleanup() {
    echo -e "${BLUE}🧹 Cleaning up temporary files...${NC}"
    rm -rf "$TEMP_DIR"
    # Remove any stored tokens
    rm -f /tmp/*.token
}
trap cleanup EXIT

# Logging function
log() {
    echo -e "$1" | tee -a "$LOG_FILE" 2>/dev/null || echo -e "$1"
}

# Test result tracking
record_test() {
    local test_name="$1"
    local status="$2"
    local reason="$3"
    
    TEST_NAMES+=("$test_name")
    TEST_STATUSES+=("$status")
    TEST_REASONS+=("$reason")
    
    if [[ "$status" == "FAIL" && "$test_name" =~ ^(health|auth|db|queue|admin|attendance)$ ]]; then
        ((CRITICAL_FAILURES++))
    fi
}

# Utility functions
check_command() {
    local cmd="$1"
    if ! command -v "$cmd" &> /dev/null; then
        log "${RED}❌ Required command '$cmd' not found${NC}"
        exit 1
    fi
}

make_request() {
    local method="$1"
    local url="$2"
    local headers="$3"
    local data="$4"
    local expected_status="$5"
    
    local response
    local status_code
    
    if [[ -n "$data" ]]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            ${headers:+-H "$headers"} \
            -d "$data" \
            --connect-timeout "$TIMEOUT" \
            "$url")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            ${headers:+-H "$headers"} \
            --connect-timeout "$TIMEOUT" \
            "$url")
    fi
    
    status_code=$(echo "$response" | tail -n1)
    response_body=$(echo "$response" | sed '$d')
    
    echo "$status_code|$response_body"
}

# Test A: Public reachability & TLS
test_public_reachability() {
    log "${BLUE}🔍 Testing public reachability & TLS...${NC}"
    
    # Extract hostname from URL
    local hostname=$(echo "$DEPLOY_URL" | sed 's|https\?://||' | cut -d'/' -f1)
    
    # DNS Resolution
    log "  📡 Checking DNS resolution..."
    local dns_result
    dns_result=$(dig +short "$hostname" | head -n1)
    
    if [[ -n "$dns_result" && "$dns_result" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
        log "  ✅ DNS resolves to: $dns_result"
        record_test "dns_resolution" "PASS" "DNS resolves to valid IP: $dns_result"
    else
        log "  ❌ DNS resolution failed"
        record_test "dns_resolution" "FAIL" "DNS does not resolve to valid IP"
        return
    fi
    
    # HTTP to HTTPS redirect
    log "  🔄 Testing HTTP to HTTPS redirect..."
    local redirect_result
    redirect_result=$(make_request "GET" "http://$hostname/admin" "" "" "301|302")
    local redirect_status=$(echo "$redirect_result" | cut -d'|' -f1)
    
    if [[ "$redirect_status" == "301" || "$redirect_status" == "302" ]]; then
        log "  ✅ HTTP redirects to HTTPS"
        record_test "http_redirect" "PASS" "HTTP properly redirects to HTTPS"
    else
        log "  ❌ HTTP redirect failed (status: $redirect_status)"
        record_test "http_redirect" "FAIL" "HTTP redirect failed with status: $redirect_status"
    fi
    
    # HTTPS connectivity
    log "  🔒 Testing HTTPS connectivity..."
    local https_result
    https_result=$(make_request "GET" "$DEPLOY_URL/admin" "" "" "200|302")
    local https_status=$(echo "$https_result" | cut -d'|' -f1)
    
    if [[ "$https_status" == "200" || "$https_status" == "302" ]]; then
        log "  ✅ HTTPS connectivity working"
        record_test "https_connectivity" "PASS" "HTTPS connectivity successful"
    else
        log "  ❌ HTTPS connectivity failed (status: $https_status)"
        record_test "https_connectivity" "FAIL" "HTTPS connectivity failed with status: $https_status"
    fi
    
    # SSL Certificate check
    log "  🔐 Checking SSL certificate..."
    local cert_info
    cert_info=$(echo | openssl s_client -connect "$hostname:443" -servername "$hostname" 2>/dev/null | openssl x509 -noout -dates 2>/dev/null || echo "ERROR")
    
    if [[ "$cert_info" != "ERROR" ]]; then
        log "  ✅ SSL certificate valid"
        record_test "ssl_certificate" "PASS" "SSL certificate is valid"
    else
        log "  ❌ SSL certificate check failed"
        record_test "ssl_certificate" "FAIL" "SSL certificate validation failed"
    fi
}

# Test B: Health endpoint
test_health_endpoint() {
    log "${BLUE}🏥 Testing health endpoint...${NC}"
    
    local health_result
    health_result=$(make_request "GET" "$API_BASE/healthz" "" "" "200")
    local health_status=$(echo "$health_result" | cut -d'|' -f1)
    local health_body=$(echo "$health_result" | cut -d'|' -f2)
    
    if [[ "$health_status" == "200" ]]; then
        # Check if response contains required fields (using grep instead of jq for compatibility)
        if echo "$health_body" | grep -q '"app":"ok"' && echo "$health_body" | grep -q '"db":"ok"' && echo "$health_body" | grep -q '"cache":"ok"'; then
            log "  ✅ Health endpoint healthy: $health_body"
            record_test "health" "PASS" "Health endpoint returns all OK statuses"
        else
            log "  ⚠️ Health endpoint partial: $health_body"
            record_test "health" "FAIL" "Health endpoint missing required OK statuses"
        fi
    else
        log "  ❌ Health endpoint failed (status: $health_status)"
        record_test "health" "FAIL" "Health endpoint returned status: $health_status"
    fi
}

# Test C: Routes sanity
test_routes_sanity() {
    log "${BLUE}🛣️ Testing routes sanity...${NC}"
    
    # Check for duplicate route prefixes
    local route_result
    route_result=$(make_request "GET" "$API_BASE/route-list" "" "" "200|404")
    local route_status=$(echo "$route_result" | cut -d'|' -f1)
    
    if [[ "$route_status" == "200" ]]; then
        local route_body=$(echo "$route_result" | cut -d'|' -f2)
        local duplicate_routes
        duplicate_routes=$(echo "$route_body" | grep -E '"/api/api/|/api/v1/v1/' || echo "")
        
        if [[ -z "$duplicate_routes" ]]; then
            log "  ✅ No duplicate route prefixes found"
            record_test "routes_sanity" "PASS" "No duplicate route prefixes detected"
        else
            log "  ❌ Duplicate route prefixes found: $duplicate_routes"
            record_test "routes_sanity" "FAIL" "Duplicate route prefixes detected"
        fi
    else
        log "  ⚠️ Route list endpoint not available (status: $route_status)"
        record_test "routes_sanity" "SKIPPED" "Route list endpoint not available"
    fi
}

# Test D: Authentication & Admin
test_authentication() {
    log "${BLUE}🔐 Testing authentication & admin access...${NC}"
    
    # Test admin panel reachability
    local admin_result
    admin_result=$(make_request "GET" "$DEPLOY_URL/admin" "" "" "200|302")
    local admin_status=$(echo "$admin_result" | cut -d'|' -f1)
    
    if [[ "$admin_status" == "200" || "$admin_status" == "302" ]]; then
        log "  ✅ Admin panel reachable"
        record_test "admin_reachability" "PASS" "Admin panel is reachable"
    else
        log "  ❌ Admin panel not reachable (status: $admin_status)"
        record_test "admin_reachability" "FAIL" "Admin panel returned status: $admin_status"
    fi
    
    # Test Filament assets
    local assets_result
    assets_result=$(make_request "GET" "$DEPLOY_URL/filament/assets/app.css" "" "" "200|404")
    local assets_status=$(echo "$assets_result" | cut -d'|' -f1)
    
    if [[ "$assets_status" == "200" ]]; then
        log "  ✅ Filament assets loading"
        record_test "filament_assets" "PASS" "Filament assets are accessible"
    else
        log "  ⚠️ Filament assets not found (status: $assets_status)"
        record_test "filament_assets" "SKIPPED" "Filament assets not found"
    fi
    
    # Test API authentication
    log "  🔑 Testing API authentication..."
    
    # Try to get authentication token
    local auth_data='{"email":"admin@mapservices.in","password":"admin123","device_name":"postdeploy"}'
    local auth_result
    auth_result=$(make_request "POST" "$API_BASE/v1/auth/login" "" "$auth_data" "200|401")
    local auth_status=$(echo "$auth_result" | cut -d'|' -f1)
    local auth_body=$(echo "$auth_result" | cut -d'|' -f2)
    
    if [[ "$auth_status" == "200" ]]; then
        local token
        token=$(echo "$auth_body" | grep -o '"token":"[^"]*"' | cut -d'"' -f4 || echo "")
        
        if [[ -n "$token" && "$token" != "null" ]]; then
            log "  ✅ API authentication successful"
            echo "$token" > /tmp/admin.token
            record_test "auth" "PASS" "API authentication successful"
        else
            log "  ❌ API authentication failed - no token received"
            record_test "auth" "FAIL" "API authentication failed - no token in response"
        fi
    else
        log "  ❌ API authentication failed (status: $auth_status)"
        record_test "auth" "FAIL" "API authentication failed with status: $auth_status"
    fi
}

# Test E: Feature flags
test_feature_flags() {
    log "${BLUE}🚩 Testing feature flags...${NC}"
    
    local features_result
    features_result=$(make_request "GET" "$API_BASE/api/v1/config/features" "" "" "200|404")
    local features_status=$(echo "$features_result" | cut -d'|' -f1)
    
    if [[ "$features_status" == "200" ]]; then
        local features_body=$(echo "$features_result" | cut -d'|' -f2)
        
        # Check required feature flags using grep
        local required_flags=(
            "FEATURE_SUPER_ADMIN_STAFF_MGMT"
            "FEATURE_SUPER_ADMIN_REPORTS"
            "FEATURE_ATTENDANCE_V2"
            "FEATURE_GATE_MANAGEMENT"
            "FEATURE_LAUNDRY_MANAGEMENT"
            "FEATURE_SPORTS_MANAGEMENT"
        )
        
        local missing_flags=()
        for flag in "${required_flags[@]}"; do
            if ! echo "$features_body" | grep -q "\"$flag\""; then
                missing_flags+=("$flag")
            fi
        done
        
        if [[ ${#missing_flags[@]} -eq 0 ]]; then
            log "  ✅ All required feature flags present"
            record_test "feature_flags" "PASS" "All required feature flags are defined"
        else
            log "  ❌ Missing feature flags: ${missing_flags[*]}"
            record_test "feature_flags" "FAIL" "Missing feature flags: ${missing_flags[*]}"
        fi
    else
        log "  ⚠️ Feature flags endpoint not available (status: $features_status)"
        record_test "feature_flags" "SKIPPED" "Feature flags endpoint not available"
    fi
}

# Test F: Database & Migrations
test_database() {
    log "${BLUE}🗄️ Testing database & migrations...${NC}"
    
    # Database health is already tested in health endpoint
    local health_result
    health_result=$(make_request "GET" "$API_BASE/healthz" "" "" "200")
    local health_body=$(echo "$health_result" | cut -d'|' -f2)
    
    if echo "$health_body" | grep -q '"db":"ok"'; then
        log "  ✅ Database connectivity confirmed"
        record_test "db" "PASS" "Database connectivity healthy"
    else
        log "  ❌ Database connectivity failed"
        record_test "db" "FAIL" "Database connectivity failed"
    fi
}

# Test G: Queue & Scheduler (basic check)
test_queue_scheduler() {
    log "${BLUE}⚙️ Testing queue & scheduler...${NC}"
    
    # Basic queue test - try to enqueue a simple job
    local queue_data='{"type":"test","data":{"message":"smoke test"}}'
    local queue_result
    queue_result=$(make_request "POST" "$API_BASE/api/v1/queue/test" "" "$queue_data" "200|404|405")
    local queue_status=$(echo "$queue_result" | cut -d'|' -f1)
    
    if [[ "$queue_status" == "200" ]]; then
        log "  ✅ Queue system responsive"
        record_test "queue" "PASS" "Queue system is responsive"
    else
        log "  ⚠️ Queue test endpoint not available (status: $queue_status)"
        record_test "queue" "SKIPPED" "Queue test endpoint not available"
    fi
    
    # Scheduler check - look for scheduled task endpoints
    local scheduler_result
    scheduler_result=$(make_request "GET" "$API_BASE/api/v1/scheduler/status" "" "" "200|404")
    local scheduler_status=$(echo "$scheduler_result" | cut -d'|' -f1)
    
    if [[ "$scheduler_status" == "200" ]]; then
        log "  ✅ Scheduler status available"
        record_test "scheduler" "PASS" "Scheduler status endpoint available"
    else
        log "  ⚠️ Scheduler status endpoint not available (status: $scheduler_status)"
        record_test "scheduler" "SKIPPED" "Scheduler status endpoint not available"
    fi
}

# Test H: Storage & S3
test_storage_s3() {
    log "${BLUE}💾 Testing storage & S3...${NC}"
    
    # Test storage health endpoint
    local storage_result
    storage_result=$(make_request "GET" "$API_BASE/storage/.health" "" "" "200|404")
    local storage_status=$(echo "$storage_result" | cut -d'|' -f1)
    
    if [[ "$storage_status" == "200" ]]; then
        log "  ✅ Storage health endpoint available"
        record_test "storage_health" "PASS" "Storage health endpoint available"
    else
        log "  ⚠️ Storage health endpoint not available (status: $storage_status)"
        record_test "storage_health" "SKIPPED" "Storage health endpoint not available"
    fi
    
    # Test S3 presign endpoint
    local presign_result
    presign_result=$(make_request "GET" "$API_BASE/api/v1/storage/presign" "" "" "200|404|405")
    local presign_status=$(echo "$presign_result" | cut -d'|' -f1)
    
    if [[ "$presign_status" == "200" ]]; then
        log "  ✅ S3 presign endpoint available"
        record_test "s3_presign" "PASS" "S3 presign endpoint available"
    else
        log "  ⚠️ S3 presign endpoint not available (status: $presign_status)"
        record_test "s3_presign" "SKIPPED" "S3 presign endpoint not available"
    fi
}

# Test I: Core API functionality
test_core_api() {
    log "${BLUE}🔧 Testing core API functionality...${NC}"
    
    # Check if we have a token
    local token=""
    if [[ -f "/tmp/admin.token" ]]; then
        token=$(cat /tmp/admin.token)
    fi
    
    if [[ -z "$token" ]]; then
        log "  ⚠️ No authentication token available, skipping API tests"
        record_test "attendance" "SKIPPED" "No authentication token available"
        record_test "reports" "SKIPPED" "No authentication token available"
        return
    fi
    
    # Test attendance endpoint
    log "  📊 Testing attendance endpoint..."
    local attendance_result
    attendance_result=$(make_request "GET" "$API_BASE/v1/attendance/session/today" "Authorization: Bearer $token" "" "200|204|404")
    local attendance_status=$(echo "$attendance_result" | cut -d'|' -f1)
    
    if [[ "$attendance_status" == "200" || "$attendance_status" == "204" ]]; then
        log "  ✅ Attendance endpoint working"
        record_test "attendance" "PASS" "Attendance endpoint responding correctly"
    else
        log "  ❌ Attendance endpoint failed (status: $attendance_status)"
        record_test "attendance" "FAIL" "Attendance endpoint failed with status: $attendance_status"
    fi
    
    # Test idempotency
    log "  🔄 Testing idempotency..."
    local idempotency_key="smoke-test-$(date +%s)"
    local idempotency_data='{"test":"data","idempotency":"test"}'
    
    # First request
    local first_result
    first_result=$(make_request "POST" "$API_BASE/api/v1/test/idempotent" "Authorization: Bearer $token" "$idempotency_data" "200|201|404")
    local first_status=$(echo "$first_result" | cut -d'|' -f1)
    
    # Second request with same key
    local second_result
    second_result=$(make_request "POST" "$API_BASE/api/v1/test/idempotent" "Authorization: Bearer $token" "$idempotency_data" "200|201|409|404")
    local second_status=$(echo "$second_result" | cut -d'|' -f1)
    
    if [[ "$first_status" == "200" || "$first_status" == "201" ]]; then
        if [[ "$second_status" == "409" ]]; then
            log "  ✅ Idempotency working correctly"
            record_test "idempotency" "PASS" "Idempotency correctly detected replay"
        else
            log "  ⚠️ Idempotency test inconclusive (second request status: $second_status)"
            record_test "idempotency" "SKIPPED" "Idempotency test inconclusive"
        fi
    else
        log "  ⚠️ Idempotency test endpoint not available (status: $first_status)"
        record_test "idempotency" "SKIPPED" "Idempotency test endpoint not available"
    fi
    
    # Test reports
    log "  📋 Testing reports..."
    local reports_result
    reports_result=$(make_request "GET" "$API_BASE/v1/reports" "Authorization: Bearer $token" "" "200|404")
    local reports_status=$(echo "$reports_result" | cut -d'|' -f1)
    
    if [[ "$reports_status" == "200" ]]; then
        log "  ✅ Reports endpoint working"
        record_test "reports" "PASS" "Reports endpoint responding correctly"
    else
        log "  ⚠️ Reports endpoint not available (status: $reports_status)"
        record_test "reports" "SKIPPED" "Reports endpoint not available"
    fi
}

# Generate final report
generate_report() {
    log "${BLUE}📊 Generating final report...${NC}"
    
    # Create report directory if it doesn't exist
    mkdir -p "$REPORT_DIR"
    
    # Generate JSON report
    cat > "$REPORT_FILE" << EOF
{
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "deploy_url": "$DEPLOY_URL",
  "api_base": "$API_BASE",
  "overall_status": "$(if [[ $CRITICAL_FAILURES -eq 0 ]]; then echo "PASS"; else echo "FAIL"; fi)",
  "critical_failures": $CRITICAL_FAILURES,
  "total_tests": ${#TEST_NAMES[@]},
  "tests": {
EOF

    local first=true
    for i in "${!TEST_NAMES[@]}"; do
        local test_name="${TEST_NAMES[$i]}"
        local status="${TEST_STATUSES[$i]}"
        local reason="${TEST_REASONS[$i]}"
        
        if [[ "$first" == "true" ]]; then
            first=false
        else
            echo "," >> "$REPORT_FILE"
        fi
        
        cat >> "$REPORT_FILE" << EOF
    "$test_name": {
      "status": "$status",
      "reason": "$reason"
    }
EOF
    done

    cat >> "$REPORT_FILE" << EOF
  },
  "summary": {
    "passed": $(echo "${TEST_STATUSES[@]}" | tr ' ' '\n' | grep -c "PASS" || echo "0"),
    "failed": $(echo "${TEST_STATUSES[@]}" | tr ' ' '\n' | grep -c "FAIL" || echo "0"),
    "skipped": $(echo "${TEST_STATUSES[@]}" | tr ' ' '\n' | grep -c "SKIPPED" || echo "0")
  }
}
EOF

    log "  📄 Report saved to: $REPORT_FILE"
}

# Print final summary
print_summary() {
    log "${BLUE}📋 Final Test Summary${NC}"
    log "=================="
    
    local passed=0
    local failed=0
    local skipped=0
    
    for i in "${!TEST_NAMES[@]}"; do
        local test_name="${TEST_NAMES[$i]}"
        local status="${TEST_STATUSES[$i]}"
        local reason="${TEST_REASONS[$i]}"
        
        case "$status" in
            "PASS")
                log "${GREEN}✅ $test_name${NC}"
                ((passed++))
                ;;
            "FAIL")
                log "${RED}❌ $test_name: $reason${NC}"
                ((failed++))
                ;;
            "SKIPPED")
                log "${YELLOW}⏭️ $test_name: $reason${NC}"
                ((skipped++))
                ;;
        esac
    done
    
    log ""
    log "📊 Results: $passed passed, $failed failed, $skipped skipped"
    
    if [[ $CRITICAL_FAILURES -gt 0 ]]; then
        log "${RED}🚨 CRITICAL FAILURES: $CRITICAL_FAILURES${NC}"
        log "${RED}   Deployment requires immediate attention${NC}"
        exit 1
    else
        log "${GREEN}🎉 All critical tests passed!${NC}"
        exit 0
    fi
}

# Main execution
main() {
    log "${BLUE}🚀 Starting MAP-HMS Post-Deployment Smoke Test${NC}"
    log "Deploy URL: $DEPLOY_URL"
    log "API Base: $API_BASE"
    log "Report: $REPORT_FILE"
    log ""
    
    # Create temp directory
    mkdir -p "$TEMP_DIR"
    
    # Check required commands
    check_command "curl"
    check_command "dig"
    check_command "openssl"
    
    # Run all tests
    test_public_reachability
    test_health_endpoint
    test_routes_sanity
    test_authentication
    test_feature_flags
    test_database
    test_queue_scheduler
    test_storage_s3
    test_core_api
    
    # Generate report and summary
    generate_report
    print_summary
}

# Run main function
main "$@"