#!/bin/bash
# Documentation Cleanup Script
# Purpose: Remove temporary status/implementation documentation files
# Keep only essential documentation

set -e

echo "🧹 Starting documentation cleanup..."

# Create archive directory
ARCHIVE_DIR="_audit/cleanup-$(date +%Y%m%d_%H%M%S)"
mkdir -p "$ARCHIVE_DIR"

echo "📦 Created archive directory: $ARCHIVE_DIR"

# Move status and implementation files to archive
echo "📄 Archiving status files..."
find . -maxdepth 1 -type f \( \
    -name "*_COMPLETE*.md" -o \
    -name "*_FIXED*.md" -o \
    -name "*_STATUS*.md" -o \
    -name "*_SUMMARY*.md" -o \
    -name "*_SUCCESS*.md" -o \
    -name "*_READY*.md" -o \
    -name "*_DIAGNOSIS*.md" -o \
    -name "*_TROUBLESHOOTING*.md" -o \
    -name "*_BEFORE_AFTER*.md" -o \
    -name "*_EXPLAINED*.md" -o \
    -name "*_FIX*.md" -o \
    -name "GIT_PUSH*.md" -o \
    -name "*_GUIDE.md" -o \
    -name "WIZARD_*.md" -o \
    -name "ONBOARDING_V2*.md" -o \
    -name "POSTGRESQL_*.md" -o \
    -name "MYSQL_*.md" -o \
    -name "TENANCY_*_PERCENT*.md" -o \
    -name "AUTHENTICATION_GUIDE.md" -o \
    -name "LOGIN_*.md" -o \
    -name "HOW_TO_*.md" -o \
    -name "REFRESH_*.md" -o \
    -name "404_*.md" -o \
    -name "500_*.md" -o \
    -name "NEXT_STEPS*.md" -o \
    -name "RESOURCES_*.md" -o \
    -name "STAFF_USERS*.md" -o \
    -name "DASHBOARD_*.md" -o \
    -name "CSRF_*.md" -o \
    -name "CSS_*.md" -o \
    -name "FILAMENT_*.md" -o \
    -name "WORKING_*.md" \
\) -exec mv {} "$ARCHIVE_DIR/" \;

# Move screenshots to assets
echo "🖼️  Moving screenshots..."
mkdir -p assets/screenshots
find . -maxdepth 1 -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" \) -exec mv {} assets/screenshots/ \; 2>/dev/null || true

echo "✅ Cleanup complete!"
echo ""
echo "📊 Summary:"
echo "  - Archived files: $(ls -1 "$ARCHIVE_DIR" | wc -l)"
echo "  - Location: $ARCHIVE_DIR"
echo "  - Screenshots moved to: assets/screenshots/"
echo ""
echo "📝 Essential documentation retained:"
ls -1 *.md 2>/dev/null | grep -E "(prd_|erd_|data_dictionary|api_spec|design_system|coding_standards|user_stories|document_index|README|SECURITY|CONTRIBUTING|DEPLOYMENT_GUIDE|QUICK_START|integration_runbooks|repo_setup|OPS_ANALYTICS|MOBILE_PRODUCTION|config_samples)" || echo "  (Check manually)"
echo ""
echo "🎉 Done! Your project is now clean and organized."


