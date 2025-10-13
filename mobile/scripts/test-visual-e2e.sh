#!/bin/bash

###############################################################################
# MAP-HMS Mobile Apps - Visual E2E Testing Script
# 
# This script runs comprehensive visual E2E tests for both Student and Staff
# apps, captures screenshots, and generates an HTML report.
#
# Usage:
#   ./scripts/test-visual-e2e.sh [student|staff|both]
#
# Examples:
#   ./scripts/test-visual-e2e.sh both       # Test both apps (default)
#   ./scripts/test-visual-e2e.sh student    # Test student app only
#   ./scripts/test-visual-e2e.sh staff      # Test staff app only
###############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
TEST_MODE=${1:-both}
PLATFORM=${2:-android}
SCREENSHOTS_DIR="e2e/screenshots"
REPORT_PATH="$SCREENSHOTS_DIR/test-report.html"

echo ""
echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${CYAN}   📱 MAP-HMS Mobile Apps - Visual E2E Testing${NC}"
echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}Test Mode:${NC} $TEST_MODE"
echo -e "${BLUE}Platform:${NC} $PLATFORM"
echo ""

# Function to print section headers
print_section() {
    echo ""
    echo -e "${YELLOW}═══════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}  $1${NC}"
    echo -e "${YELLOW}═══════════════════════════════════════════════════${NC}"
    echo ""
}

# Function to check prerequisites
check_prerequisites() {
    print_section "📋 Checking Prerequisites"
    
    # Check if Detox CLI is installed
    if ! command -v detox &> /dev/null; then
        echo -e "${YELLOW}⚠️  Detox CLI not found. Installing...${NC}"
        npm install -g detox-cli
    else
        echo -e "${GREEN}✅ Detox CLI installed${NC}"
    fi
    
    # Check if node_modules exists
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}⚠️  Node modules not found. Installing...${NC}"
        npm install
    else
        echo -e "${GREEN}✅ Node modules installed${NC}"
    fi
    
    # Check Android setup for Android platform
    if [ "$PLATFORM" == "android" ]; then
        if command -v adb &> /dev/null; then
            echo -e "${GREEN}✅ Android SDK installed${NC}"
            
            # Check for devices/emulators
            DEVICE_COUNT=$(adb devices | grep -v "List" | grep "device" | wc -l | xargs)
            if [ "$DEVICE_COUNT" -gt 0 ]; then
                echo -e "${GREEN}✅ Android device/emulator connected${NC}"
            else
                echo -e "${RED}❌ No Android devices/emulators found${NC}"
                echo -e "${YELLOW}   Please start an emulator or connect a device${NC}"
                exit 1
            fi
        else
            echo -e "${RED}❌ Android SDK not found${NC}"
            echo -e "${YELLOW}   Please install Android SDK and add to PATH${NC}"
            exit 1
        fi
    fi
    
    echo -e "${GREEN}✅ All prerequisites met${NC}"
}

# Function to clean previous screenshots
clean_screenshots() {
    print_section "🧹 Cleaning Previous Screenshots"
    
    if [ -d "$SCREENSHOTS_DIR" ]; then
        rm -rf "$SCREENSHOTS_DIR"
        echo -e "${GREEN}✅ Cleaned previous screenshots${NC}"
    fi
    
    mkdir -p "$SCREENSHOTS_DIR/student"
    mkdir -p "$SCREENSHOTS_DIR/staff"
    echo -e "${GREEN}✅ Created screenshot directories${NC}"
}

# Function to build app
build_app() {
    local APP_VARIANT=$1
    print_section "🔨 Building $APP_VARIANT App"
    
    echo -e "${CYAN}Building ${APP_VARIANT} app for ${PLATFORM}...${NC}"
    
    if [ "$PLATFORM" == "android" ]; then
        APP_VARIANT=$APP_VARIANT detox build --configuration android.emu.debug
    else
        APP_VARIANT=$APP_VARIANT detox build --configuration ios.sim.debug
    fi
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ ${APP_VARIANT} app built successfully${NC}"
    else
        echo -e "${RED}❌ Failed to build ${APP_VARIANT} app${NC}"
        exit 1
    fi
}

# Function to run tests
run_tests() {
    local APP_VARIANT=$1
    local TEST_FILE=$2
    print_section "🧪 Testing $APP_VARIANT App"
    
    echo -e "${CYAN}Running ${APP_VARIANT} app E2E tests with screenshots...${NC}"
    
    if [ "$PLATFORM" == "android" ]; then
        APP_VARIANT=$APP_VARIANT detox test \
            --configuration android.emu.debug \
            --take-screenshots all \
            --record-logs all \
            --loglevel info \
            "$TEST_FILE" || true
    else
        APP_VARIANT=$APP_VARIANT detox test \
            --configuration ios.sim.debug \
            --take-screenshots all \
            --record-logs all \
            --loglevel info \
            "$TEST_FILE" || true
    fi
    
    # Note: We use || true to continue even if some tests fail
    # This is intentional as we want to capture screenshots even if tests fail
    
    echo -e "${GREEN}✅ ${APP_VARIANT} app tests completed${NC}"
}

# Function to generate HTML report
generate_report() {
    print_section "📊 Generating Visual Test Report"
    
    echo -e "${CYAN}Generating comprehensive HTML report...${NC}"
    
    node e2e/helpers/test-report.js
    
    if [ -f "$REPORT_PATH" ]; then
        echo -e "${GREEN}✅ Report generated successfully${NC}"
        echo -e "${BLUE}   Report location: ${REPORT_PATH}${NC}"
    else
        echo -e "${YELLOW}⚠️  Report generation completed but file not found${NC}"
    fi
}

# Function to open report
open_report() {
    if [ -f "$REPORT_PATH" ]; then
        print_section "🌐 Opening Test Report"
        
        echo -e "${CYAN}Opening report in browser...${NC}"
        
        # Detect OS and open accordingly
        case "$OSTYPE" in
            darwin*)  open "$REPORT_PATH" ;; 
            linux*)   xdg-open "$REPORT_PATH" ;;
            msys*)    start "$REPORT_PATH" ;;
            *)        echo -e "${YELLOW}⚠️  Please open manually: $REPORT_PATH${NC}" ;;
        esac
        
        echo -e "${GREEN}✅ Report opened${NC}"
    fi
}

# Function to print summary
print_summary() {
    print_section "📈 Test Summary"
    
    # Count screenshots
    STUDENT_COUNT=$(find "$SCREENSHOTS_DIR/student" -name "*.png" 2>/dev/null | wc -l | xargs)
    STAFF_COUNT=$(find "$SCREENSHOTS_DIR/staff" -name "*.png" 2>/dev/null | wc -l | xargs)
    TOTAL_COUNT=$((STUDENT_COUNT + STAFF_COUNT))
    
    echo -e "${BLUE}Screenshots Captured:${NC}"
    echo -e "  Student App: ${GREEN}${STUDENT_COUNT}${NC} screenshots"
    echo -e "  Staff App:   ${GREEN}${STAFF_COUNT}${NC} screenshots"
    echo -e "  Total:       ${GREEN}${TOTAL_COUNT}${NC} screenshots"
    echo ""
    echo -e "${BLUE}Report:${NC} ${REPORT_PATH}"
    echo ""
    echo -e "${GREEN}✅ Visual E2E testing complete!${NC}"
}

# Main execution
main() {
    # Check prerequisites
    check_prerequisites
    
    # Clean previous screenshots
    clean_screenshots
    
    # Run tests based on mode
    if [ "$TEST_MODE" == "both" ] || [ "$TEST_MODE" == "student" ]; then
        build_app "student"
        run_tests "student" "e2e/student-app-visual.e2e.js"
    fi
    
    if [ "$TEST_MODE" == "both" ] || [ "$TEST_MODE" == "staff" ]; then
        build_app "staff"
        run_tests "staff" "e2e/staff-app-visual.e2e.js"
    fi
    
    # Generate and open report
    generate_report
    open_report
    
    # Print summary
    print_summary
    
    echo ""
    echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}   🎉 All done! Check the HTML report for results.${NC}"
    echo -e "${PURPLE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
}

# Run main function
main

