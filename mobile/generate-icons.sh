#!/bin/bash

# Generate Android app icons from MAP logo
# Convert SVG to PNG in required sizes for Android

SVG_FILE="src/assets/map-logo.svg"
BASE_DIR="android/app/src/main/res"

# Android icon sizes (density -> size in pixels)
declare -a DENSITIES=("mipmap-mdpi:48" "mipmap-hdpi:72" "mipmap-xhdpi:96" "mipmap-xxhdpi:144" "mipmap-xxxhdpi:192")

echo "Generating Android app icons from MAP logo..."

# Check if magick (ImageMagick v7) or convert (v6) is available
if command -v magick &> /dev/null; then
    CONVERT_CMD="magick"
elif command -v convert &> /dev/null; then
    CONVERT_CMD="convert"
else
    echo "Error: ImageMagick not found. Please install it: brew install imagemagick"
    exit 1
fi

echo "Using $CONVERT_CMD command..."

# First, convert SVG to a high-res PNG (512x512) for better quality
echo "Converting SVG to high-res PNG..."
$CONVERT_CMD -background transparent "$SVG_FILE" -resize 512x512 "src/assets/logo-temp.png" 2>&1

if [ $? -ne 0 ]; then
    echo "Error: Failed to convert SVG. Trying alternative method..."
    # Alternative: use qlmanage if available
    if command -v qlmanage &> /dev/null; then
        qlmanage -t -s 512 -o "src/assets/" "$SVG_FILE" 2>&1
        mv src/assets/map-logo.svg.png src/assets/logo-temp.png
    else
        echo "Error: No suitable conversion tool found. Please install ImageMagick or use online converter."
        exit 1
    fi
fi

# Generate icons for each density
for DENSITY_SIZE in "${DENSITIES[@]}"; do
    IFS=':' read -r DENSITY SIZE <<< "$DENSITY_SIZE"
    echo "Generating $DENSITY icon (${SIZE}x${SIZE})..."
    
    mkdir -p "$BASE_DIR/$DENSITY"
    
    # Generate square launcher icon
    $CONVERT_CMD -background transparent "src/assets/logo-temp.png" \
        -resize "${SIZE}x${SIZE}" \
        "$BASE_DIR/$DENSITY/ic_launcher.png"
    
    # Generate round launcher icon (same size, will be clipped by Android)
    cp "$BASE_DIR/$DENSITY/ic_launcher.png" "$BASE_DIR/$DENSITY/ic_launcher_round.png"
done

# Clean up temp file
rm -f "src/assets/logo-temp.png"

echo "✅ App icons generated successfully!"
echo ""
echo "Generated icons for:"
for DENSITY_SIZE in "${DENSITIES[@]}"; do
    IFS=':' read -r DENSITY SIZE <<< "$DENSITY_SIZE"
    echo "  - $DENSITY (${SIZE}x${SIZE})"
done

