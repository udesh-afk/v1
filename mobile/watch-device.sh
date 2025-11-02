#!/bin/bash

# Watch Device Screen During Test Execution
# Opens scrcpy to watch device screen while running tests

set -e

# Colors
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "=========================================="
echo "Device Screen Watcher"
echo "=========================================="
echo ""

# Check if device is connected
if ! adb devices | grep -q "device$"; then
    echo "Error: No Android device connected"
    exit 1
fi

# Check if scrcpy is installed
if command -v scrcpy &> /dev/null; then
    echo -e "${CYAN}Starting scrcpy to watch device screen...${NC}"
    echo "Close scrcpy window when done"
    echo ""
    scrcpy &
    SCRCPY_PID=$!
    
    echo "scrcpy started (PID: $SCRCPY_PID)"
    echo ""
    echo "Now run your test in another terminal:"
    echo "  cd mobile"
    echo "  maestro test maestro/e2e-rector-pii-reveal.yaml"
    echo ""
    echo -e "${YELLOW}Press Ctrl+C to stop scrcpy${NC}"
    
    wait $SCRCPY_PID
else
    echo "scrcpy is not installed."
    echo ""
    echo "Install scrcpy to watch device screen:"
    echo "  macOS: brew install scrcpy"
    echo "  Linux: sudo apt install scrcpy"
    echo "  Or: https://github.com/Genymobile/scrcpy"
    echo ""
    echo "Alternatively, just watch your physical device screen"
    echo "while tests run in another terminal."
fi

