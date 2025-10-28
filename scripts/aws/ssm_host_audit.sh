#!/bin/bash

# MAP-HMS AWS SSM Host Audit Script
# Version: 1.0
# Purpose: Deep host-level checks for EC2/ECS instances via AWS Systems Manager

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
AUDIT_DIR="${SCRIPT_DIR}/../docs/aws/host_audit"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
AUDIT_OUTPUT_DIR="${AUDIT_DIR}/${TIMESTAMP}"
LOG_FILE="${AUDIT_OUTPUT_DIR}/host_audit.log"

# Default values
INSTANCE_ID=""
ECS_CLUSTER=""
ECS_SERVICE=""
TIMEOUT="${TIMEOUT:-300}"

# Test results tracking
declare -A AUDIT_RESULTS
declare -A AUDIT_REASONS

# Logging function
log() {
    echo -e "$1" | tee -a "$LOG_FILE"
}

# Test result tracking
record_audit() {
    local test_name="$1"
    local status="$2"
    local reason="$3"
    
    AUDIT_RESULTS["$test_name"]="$status"
    AUDIT_REASONS["$test_name"]="$reason"
}

# Utility functions
check_command() {
    local cmd="$1"
    if ! command -v "$cmd" &> /dev/null; then
        log "${RED}❌ Required command '$cmd' not found${NC}"
        exit 1
    fi
}

# Execute SSM command
execute_ssm_command() {
    local instance_id="$1"
    local command="$2"
    local description="$3"
    
    log "${BLUE}🔧 $description${NC}"
    
    local command_id
    command_id=$(aws ssm send-command \
        --instance-ids "$instance_id" \
        --document-name "AWS-RunShellScript" \
        --parameters "commands=[\"$command\"]" \
        --output text \
        --query 'Command.CommandId')
    
    if [[ -z "$command_id" ]]; then
        log "  ❌ Failed to send SSM command"
        return 1
    fi
    
    log "  📤 Command sent: $command_id"
    
    # Wait for command completion
    local status="InProgress"
    local attempts=0
    local max_attempts=30
    
    while [[ "$status" == "InProgress" && $attempts -lt $max_attempts ]]; do
        sleep 10
        status=$(aws ssm get-command-invocation \
            --command-id "$command_id" \
            --instance-id "$instance_id" \
            --output text \
            --query 'Status' 2>/dev/null || echo "Failed")
        
        ((attempts++))
        log "  ⏳ Status: $status (attempt $attempts/$max_attempts)"
    done
    
    if [[ "$status" == "Success" ]]; then
        local output
        output=$(aws ssm get-command-invocation \
            --command-id "$command_id" \
            --instance-id "$instance_id" \
            --output text \
            --query 'StandardOutputContent' 2>/dev/null || echo "")
        
        local error
        error=$(aws ssm get-command-invocation \
            --command-id "$command_id" \
            --instance-id "$instance_id" \
            --output text \
            --query 'StandardErrorContent' 2>/dev/null || echo "")
        
        echo "$output"
        if [[ -n "$error" ]]; then
            log "  ⚠️ Errors: $error"
        fi
        return 0
    else
        log "  ❌ Command failed with status: $status"
        return 1
    fi
}

# Get ECS task instances
get_ecs_instances() {
    local cluster="$1"
    local service="$2"
    
    log "${BLUE}🔍 Getting ECS instances for cluster: $cluster, service: $service${NC}"
    
    local task_arns
    task_arns=$(aws ecs list-tasks \
        --cluster "$cluster" \
        --service-name "$service" \
        --output text \
        --query 'taskArns[]' 2>/dev/null || echo "")
    
    if [[ -z "$task_arns" ]]; then
        log "  ❌ No tasks found for service"
        return 1
    fi
    
    local instance_ids=()
    for task_arn in $task_arns; do
        local instance_arn
        instance_arn=$(aws ecs describe-tasks \
            --cluster "$cluster" \
            --tasks "$task_arn" \
            --output text \
            --query 'tasks[0].containerInstanceArn' 2>/dev/null || echo "")
        
        if [[ -n "$instance_arn" ]]; then
            local instance_id
            instance_id=$(aws ecs describe-container-instances \
                --cluster "$cluster" \
                --container-instances "$instance_arn" \
                --output text \
                --query 'containerInstances[0].ec2InstanceId' 2>/dev/null || echo "")
            
            if [[ -n "$instance_id" ]]; then
                instance_ids+=("$instance_id")
            fi
        fi
    done
    
    if [[ ${#instance_ids[@]} -eq 0 ]]; then
        log "  ❌ No EC2 instances found for ECS tasks"
        return 1
    fi
    
    log "  ✅ Found ${#instance_ids[@]} instances: ${instance_ids[*]}"
    echo "${instance_ids[@]}"
}

# Test A: PHP Version & Artisan
test_php_artisan() {
    local instance_id="$1"
    
    log "${BLUE}🐘 Testing PHP & Artisan...${NC}"
    
    # PHP Version
    local php_version
    php_version=$(execute_ssm_command "$instance_id" \
        "php --version | head -n1" \
        "Checking PHP version")
    
    if [[ -n "$php_version" ]]; then
        log "  ✅ PHP Version: $php_version"
        record_audit "php_version" "PASS" "PHP version: $php_version"
    else
        log "  ❌ PHP version check failed"
        record_audit "php_version" "FAIL" "PHP version check failed"
    fi
    
    # Artisan Version
    local artisan_version
    artisan_version=$(execute_ssm_command "$instance_id" \
        "cd /var/www/html && php artisan --version" \
        "Checking Artisan version")
    
    if [[ -n "$artisan_version" ]]; then
        log "  ✅ Artisan Version: $artisan_version"
        record_audit "artisan_version" "PASS" "Artisan version: $artisan_version"
    else
        log "  ❌ Artisan version check failed"
        record_audit "artisan_version" "FAIL" "Artisan version check failed"
    fi
}

# Test B: Migration Status
test_migration_status() {
    local instance_id="$1"
    
    log "${BLUE}🗄️ Testing migration status...${NC}"
    
    local migration_output
    migration_output=$(execute_ssm_command "$instance_id" \
        "cd /var/www/html && php artisan migrate:status --no-interaction" \
        "Checking migration status")
    
    if [[ -n "$migration_output" ]]; then
        # Save migration output to file
        echo "$migration_output" > "${AUDIT_OUTPUT_DIR}/migration_status.txt"
        
        # Check if migrations table exists and has entries
        if echo "$migration_output" | grep -q "migrations"; then
            log "  ✅ Migrations table exists"
            record_audit "migrations_table" "PASS" "Migrations table exists"
        else
            log "  ❌ Migrations table not found"
            record_audit "migrations_table" "FAIL" "Migrations table not found"
        fi
        
        # Check for pending migrations
        local pending_count
        pending_count=$(echo "$migration_output" | grep -c "Pending" || echo "0")
        
        if [[ "$pending_count" -eq 0 ]]; then
            log "  ✅ No pending migrations"
            record_audit "pending_migrations" "PASS" "No pending migrations"
        else
            log "  ⚠️ $pending_count pending migrations"
            record_audit "pending_migrations" "WARN" "$pending_count pending migrations"
        fi
        
        log "  📄 Migration status saved to: ${AUDIT_OUTPUT_DIR}/migration_status.txt"
    else
        log "  ❌ Migration status check failed"
        record_audit "migration_status" "FAIL" "Migration status check failed"
    fi
}

# Test C: Process Management
test_process_management() {
    local instance_id="$1"
    
    log "${BLUE}⚙️ Testing process management...${NC}"
    
    # Check PM2
    local pm2_output
    pm2_output=$(execute_ssm_command "$instance_id" \
        "pm2 list" \
        "Checking PM2 processes")
    
    if [[ -n "$pm2_output" ]]; then
        echo "$pm2_output" > "${AUDIT_OUTPUT_DIR}/pm2_status.txt"
        
        if echo "$pm2_output" | grep -q "queue:work"; then
            log "  ✅ Queue worker running in PM2"
            record_audit "pm2_queue" "PASS" "Queue worker running in PM2"
        else
            log "  ⚠️ Queue worker not found in PM2"
            record_audit "pm2_queue" "WARN" "Queue worker not found in PM2"
        fi
        
        log "  📄 PM2 status saved to: ${AUDIT_OUTPUT_DIR}/pm2_status.txt"
    else
        log "  ⚠️ PM2 not available or no processes"
        record_audit "pm2_queue" "SKIPPED" "PM2 not available"
    fi
    
    # Check Supervisor
    local supervisor_output
    supervisor_output=$(execute_ssm_command "$instance_id" \
        "supervisorctl status" \
        "Checking Supervisor processes")
    
    if [[ -n "$supervisor_output" ]]; then
        echo "$supervisor_output" > "${AUDIT_OUTPUT_DIR}/supervisor_status.txt"
        
        if echo "$supervisor_output" | grep -q "RUNNING"; then
            log "  ✅ Supervisor processes running"
            record_audit "supervisor_processes" "PASS" "Supervisor processes running"
        else
            log "  ⚠️ No Supervisor processes running"
            record_audit "supervisor_processes" "WARN" "No Supervisor processes running"
        fi
        
        log "  📄 Supervisor status saved to: ${AUDIT_OUTPUT_DIR}/supervisor_status.txt"
    else
        log "  ⚠️ Supervisor not available"
        record_audit "supervisor_processes" "SKIPPED" "Supervisor not available"
    fi
}

# Test D: Scheduler
test_scheduler() {
    local instance_id="$1"
    
    log "${BLUE}⏰ Testing scheduler...${NC}"
    
    # Check crontab
    local crontab_output
    crontab_output=$(execute_ssm_command "$instance_id" \
        "crontab -l" \
        "Checking crontab")
    
    if [[ -n "$crontab_output" ]]; then
        echo "$crontab_output" > "${AUDIT_OUTPUT_DIR}/crontab.txt"
        
        if echo "$crontab_output" | grep -q "artisan schedule:run"; then
            log "  ✅ Laravel scheduler in crontab"
            record_audit "crontab_scheduler" "PASS" "Laravel scheduler in crontab"
        else
            log "  ⚠️ Laravel scheduler not in crontab"
            record_audit "crontab_scheduler" "WARN" "Laravel scheduler not in crontab"
        fi
        
        log "  📄 Crontab saved to: ${AUDIT_OUTPUT_DIR}/crontab.txt"
    else
        log "  ⚠️ No crontab found"
        record_audit "crontab_scheduler" "SKIPPED" "No crontab found"
    fi
    
    # Check systemd timers
    local systemd_output
    systemd_output=$(execute_ssm_command "$instance_id" \
        "systemctl list-timers --no-pager" \
        "Checking systemd timers")
    
    if [[ -n "$systemd_output" ]]; then
        echo "$systemd_output" > "${AUDIT_OUTPUT_DIR}/systemd_timers.txt"
        
        if echo "$systemd_output" | grep -q "laravel"; then
            log "  ✅ Laravel systemd timers found"
            record_audit "systemd_timers" "PASS" "Laravel systemd timers found"
        else
            log "  ⚠️ No Laravel systemd timers found"
            record_audit "systemd_timers" "WARN" "No Laravel systemd timers found"
        fi
        
        log "  📄 Systemd timers saved to: ${AUDIT_OUTPUT_DIR}/systemd_timers.txt"
    else
        log "  ⚠️ Systemd timers not available"
        record_audit "systemd_timers" "SKIPPED" "Systemd timers not available"
    fi
    
    # Check Laravel schedule list
    local schedule_output
    schedule_output=$(execute_ssm_command "$instance_id" \
        "cd /var/www/html && php artisan schedule:list --timezone=Asia/Kolkata" \
        "Checking Laravel scheduled tasks")
    
    if [[ -n "$schedule_output" ]]; then
        echo "$schedule_output" > "${AUDIT_OUTPUT_DIR}/schedule_list.txt"
        
        local task_count
        task_count=$(echo "$schedule_output" | grep -c "Every" || echo "0")
        
        if [[ "$task_count" -gt 0 ]]; then
            log "  ✅ $task_count scheduled tasks found"
            record_audit "scheduled_tasks" "PASS" "$task_count scheduled tasks found"
        else
            log "  ⚠️ No scheduled tasks found"
            record_audit "scheduled_tasks" "WARN" "No scheduled tasks found"
        fi
        
        log "  📄 Schedule list saved to: ${AUDIT_OUTPUT_DIR}/schedule_list.txt"
    else
        log "  ❌ Schedule list check failed"
        record_audit "scheduled_tasks" "FAIL" "Schedule list check failed"
    fi
}

# Test E: Storage
test_storage() {
    local instance_id="$1"
    
    log "${BLUE}💾 Testing storage...${NC}"
    
    # Check storage symlink
    local storage_output
    storage_output=$(execute_ssm_command "$instance_id" \
        "ls -l /var/www/html/public/storage" \
        "Checking storage symlink")
    
    if [[ -n "$storage_output" ]]; then
        echo "$storage_output" > "${AUDIT_OUTPUT_DIR}/storage_symlink.txt"
        
        if echo "$storage_output" | grep -q "->"; then
            log "  ✅ Storage symlink exists"
            record_audit "storage_symlink" "PASS" "Storage symlink exists"
        else
            log "  ❌ Storage symlink not found"
            record_audit "storage_symlink" "FAIL" "Storage symlink not found"
        fi
        
        log "  📄 Storage symlink info saved to: ${AUDIT_OUTPUT_DIR}/storage_symlink.txt"
    else
        log "  ❌ Storage symlink check failed"
        record_audit "storage_symlink" "FAIL" "Storage symlink check failed"
    fi
    
    # Check disk space
    local disk_output
    disk_output=$(execute_ssm_command "$instance_id" \
        "df -h" \
        "Checking disk space")
    
    if [[ -n "$disk_output" ]]; then
        echo "$disk_output" > "${AUDIT_OUTPUT_DIR}/disk_space.txt"
        
        # Check root partition usage
        local root_usage
        root_usage=$(echo "$disk_output" | grep "/$" | awk '{print $5}' | sed 's/%//' || echo "0")
        
        if [[ "$root_usage" -lt 80 ]]; then
            log "  ✅ Disk usage: ${root_usage}% (healthy)"
            record_audit "disk_space" "PASS" "Disk usage: ${root_usage}%"
        elif [[ "$root_usage" -lt 90 ]]; then
            log "  ⚠️ Disk usage: ${root_usage}% (warning)"
            record_audit "disk_space" "WARN" "Disk usage: ${root_usage}% (warning)"
        else
            log "  ❌ Disk usage: ${root_usage}% (critical)"
            record_audit "disk_space" "FAIL" "Disk usage: ${root_usage}% (critical)"
        fi
        
        log "  📄 Disk space info saved to: ${AUDIT_OUTPUT_DIR}/disk_space.txt"
    else
        log "  ❌ Disk space check failed"
        record_audit "disk_space" "FAIL" "Disk space check failed"
    fi
}

# Test F: System Information
test_system_info() {
    local instance_id="$1"
    
    log "${BLUE}🖥️ Testing system information...${NC}"
    
    # System info
    local system_output
    system_output=$(execute_ssm_command "$instance_id" \
        "uname -a && cat /etc/os-release" \
        "Getting system information")
    
    if [[ -n "$system_output" ]]; then
        echo "$system_output" > "${AUDIT_OUTPUT_DIR}/system_info.txt"
        log "  ✅ System information collected"
        record_audit "system_info" "PASS" "System information collected"
        log "  📄 System info saved to: ${AUDIT_OUTPUT_DIR}/system_info.txt"
    else
        log "  ❌ System information check failed"
        record_audit "system_info" "FAIL" "System information check failed"
    fi
    
    # Memory usage
    local memory_output
    memory_output=$(execute_ssm_command "$instance_id" \
        "free -h" \
        "Checking memory usage")
    
    if [[ -n "$memory_output" ]]; then
        echo "$memory_output" > "${AUDIT_OUTPUT_DIR}/memory_usage.txt"
        log "  ✅ Memory usage collected"
        record_audit "memory_usage" "PASS" "Memory usage collected"
        log "  📄 Memory usage saved to: ${AUDIT_OUTPUT_DIR}/memory_usage.txt"
    else
        log "  ❌ Memory usage check failed"
        record_audit "memory_usage" "FAIL" "Memory usage check failed"
    fi
    
    # Network connections
    local network_output
    network_output=$(execute_ssm_command "$instance_id" \
        "netstat -tlnp" \
        "Checking network connections")
    
    if [[ -n "$network_output" ]]; then
        echo "$network_output" > "${AUDIT_OUTPUT_DIR}/network_connections.txt"
        log "  ✅ Network connections collected"
        record_audit "network_connections" "PASS" "Network connections collected"
        log "  📄 Network connections saved to: ${AUDIT_OUTPUT_DIR}/network_connections.txt"
    else
        log "  ❌ Network connections check failed"
        record_audit "network_connections" "FAIL" "Network connections check failed"
    fi
}

# Generate audit report
generate_audit_report() {
    log "${BLUE}📊 Generating audit report...${NC}"
    
    local report_file="${AUDIT_OUTPUT_DIR}/host_audit_report.json"
    
    cat > "$report_file" << EOF
{
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "instance_id": "$INSTANCE_ID",
  "ecs_cluster": "$ECS_CLUSTER",
  "ecs_service": "$ECS_SERVICE",
  "total_tests": ${#AUDIT_RESULTS[@]},
  "tests": {
EOF

    local first=true
    for test_name in "${!AUDIT_RESULTS[@]}"; do
        if [[ "$first" == "true" ]]; then
            first=false
        else
            echo "," >> "$report_file"
        fi
        
        cat >> "$report_file" << EOF
    "$test_name": {
      "status": "${AUDIT_RESULTS[$test_name]}",
      "reason": "${AUDIT_REASONS[$test_name]}"
    }
EOF
    done

    cat >> "$report_file" << EOF
  },
  "summary": {
    "passed": $(echo "${AUDIT_RESULTS[@]}" | tr ' ' '\n' | grep -c "PASS" || echo "0"),
    "failed": $(echo "${AUDIT_RESULTS[@]}" | tr ' ' '\n' | grep -c "FAIL" || echo "0"),
    "warnings": $(echo "${AUDIT_RESULTS[@]}" | tr ' ' '\n' | grep -c "WARN" || echo "0"),
    "skipped": $(echo "${AUDIT_RESULTS[@]}" | tr ' ' '\n' | grep -c "SKIPPED" || echo "0")
  },
  "output_files": [
EOF

    local files=()
    for file in "${AUDIT_OUTPUT_DIR}"/*.txt; do
        if [[ -f "$file" ]]; then
            files+=("\"$(basename "$file")\"")
        fi
    done
    
    if [[ ${#files[@]} -gt 0 ]]; then
        echo "${files[*]}" | sed 's/ /, /g' >> "$report_file"
    fi
    
    cat >> "$report_file" << EOF
  ]
}
EOF

    log "  📄 Audit report saved to: $report_file"
}

# Print final summary
print_summary() {
    log "${BLUE}📋 Final Audit Summary${NC}"
    log "====================="
    
    local passed=0
    local failed=0
    local warnings=0
    local skipped=0
    
    for test_name in "${!AUDIT_RESULTS[@]}"; do
        local status="${AUDIT_RESULTS[$test_name]}"
        local reason="${AUDIT_REASONS[$test_name]}"
        
        case "$status" in
            "PASS")
                log "${GREEN}✅ $test_name${NC}"
                ((passed++))
                ;;
            "FAIL")
                log "${RED}❌ $test_name: $reason${NC}"
                ((failed++))
                ;;
            "WARN")
                log "${YELLOW}⚠️ $test_name: $reason${NC}"
                ((warnings++))
                ;;
            "SKIPPED")
                log "${BLUE}⏭️ $test_name: $reason${NC}"
                ((skipped++))
                ;;
        esac
    done
    
    log ""
    log "📊 Results: $passed passed, $failed failed, $warnings warnings, $skipped skipped"
    log "📁 Output directory: $AUDIT_OUTPUT_DIR"
    
    if [[ $failed -gt 0 ]]; then
        log "${RED}🚨 $failed critical issues found${NC}"
        exit 1
    else
        log "${GREEN}🎉 Host audit completed successfully!${NC}"
        exit 0
    fi
}

# Usage function
usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  --instance-id ID     EC2 instance ID to audit"
    echo "  --ecs-cluster NAME  ECS cluster name"
    echo "  --ecs-service NAME  ECS service name"
    echo "  --timeout SECONDS   Command timeout (default: 300)"
    echo "  --help              Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 --instance-id i-1234567890abcdef0"
    echo "  $0 --ecs-cluster map-hms-cluster --ecs-service map-hms-app"
}

# Main execution
main() {
    # Parse command line arguments
    while [[ $# -gt 0 ]]; do
        case $1 in
            --instance-id)
                INSTANCE_ID="$2"
                shift 2
                ;;
            --ecs-cluster)
                ECS_CLUSTER="$2"
                shift 2
                ;;
            --ecs-service)
                ECS_SERVICE="$2"
                shift 2
                ;;
            --timeout)
                TIMEOUT="$2"
                shift 2
                ;;
            --help)
                usage
                exit 0
                ;;
            *)
                echo "Unknown option: $1"
                usage
                exit 1
                ;;
        esac
    done
    
    # Validate arguments
    if [[ -z "$INSTANCE_ID" && (-z "$ECS_CLUSTER" || -z "$ECS_SERVICE") ]]; then
        echo "Error: Either --instance-id or both --ecs-cluster and --ecs-service must be specified"
        usage
        exit 1
    fi
    
    log "${BLUE}🚀 Starting MAP-HMS Host Audit${NC}"
    log "Timestamp: $TIMESTAMP"
    log "Output Directory: $AUDIT_OUTPUT_DIR"
    log ""
    
    # Create output directory
    mkdir -p "$AUDIT_OUTPUT_DIR"
    
    # Check required commands
    check_command "aws"
    
    # Get instance IDs
    local instance_ids=()
    if [[ -n "$INSTANCE_ID" ]]; then
        instance_ids=("$INSTANCE_ID")
        log "Using provided instance ID: $INSTANCE_ID"
    else
        log "Getting ECS instances for cluster: $ECS_CLUSTER, service: $ECS_SERVICE"
        instance_ids=($(get_ecs_instances "$ECS_CLUSTER" "$ECS_SERVICE"))
        
        if [[ ${#instance_ids[@]} -eq 0 ]]; then
            log "${RED}❌ No instances found for ECS service${NC}"
            exit 1
        fi
    fi
    
    # Run audit on first instance (or all if needed)
    local target_instance="${instance_ids[0]}"
    log "Running audit on instance: $target_instance"
    
    # Run all tests
    test_php_artisan "$target_instance"
    test_migration_status "$target_instance"
    test_process_management "$target_instance"
    test_scheduler "$target_instance"
    test_storage "$target_instance"
    test_system_info "$target_instance"
    
    # Generate report and summary
    generate_audit_report
    print_summary
}

# Run main function
main "$@"



