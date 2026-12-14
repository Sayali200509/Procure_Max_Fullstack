#!/bin/bash

# =====================================================
# PROCUREMAX STQA PROJECT - AUTOMATED SETUP (LINUX/MAC)
# This script automates everything except screenshots
# =====================================================

echo ""
echo "============================================"
echo "PROCUREMAX STQA - LINUX/MAC SETUP"
echo "============================================"
echo ""

# Step 1: Verify Java Installation
echo "[STEP 1] Checking Java Installation..."
if ! command -v java &> /dev/null; then
    echo "ERROR: Java not found. Please install JDK 11+"
    echo "macOS: brew install openjdk@11"
    echo "Linux: sudo apt-get install openjdk-11-jdk"
    exit 1
else
    echo "SUCCESS: Java is installed"
    java -version
    echo ""
fi

# Step 2: Verify Maven Installation
echo "[STEP 2] Checking Maven Installation..."
if ! command -v mvn &> /dev/null; then
    echo "ERROR: Maven not found. Please install Maven 3.6+"
    echo "macOS: brew install maven"
    echo "Linux: sudo apt-get install maven"
    exit 1
else
    echo "SUCCESS: Maven is installed"
    mvn -version
    echo ""
fi

# Step 3: Verify Chrome Installation
echo "[STEP 3] Checking Chrome Installation..."
if command -v google-chrome &> /dev/null || command -v google-chrome-stable &> /dev/null; then
    echo "SUCCESS: Chrome is installed"
    echo ""
elif command -v chromium &> /dev/null; then
    echo "SUCCESS: Chromium is installed (will use for testing)"
    echo ""
else
    echo "WARNING: Chrome/Chromium not found"
    echo "WebDriverManager will auto-download Chrome Driver"
    echo ""
fi

# Step 4: Download Maven Dependencies
echo "[STEP 4] Downloading Maven Dependencies..."
echo "This may take 2-3 minutes..."
cd "$(dirname "$0")/../02_Code" || exit 1
mvn clean install
if [ $? -ne 0 ]; then
    echo "ERROR: Maven dependency download failed"
    exit 1
else
    echo "SUCCESS: Dependencies downloaded"
    echo ""
fi

# Step 5: Create Screenshots Folders
echo "[STEP 5] Creating Screenshots Folder Structure..."
mkdir -p "$(dirname "$0")/../05_Screenshots"/{Setup,Code_Implementation,App_Screens,Test_Execution,Results}
echo "SUCCESS: Screenshot folders created"
echo ""

# Step 6: Display Project Structure
echo "[STEP 6] Project Structure Created:"
echo ""
cd "$(dirname "$0")/.." || exit 1
tree -L 2 -a 2>/dev/null || find . -maxdepth 2 -type f | sort

echo ""
echo "============================================"
echo "SETUP COMPLETE!"
echo "============================================"
echo ""
echo "NEXT STEPS:"
echo "1. Take screenshots per SCREENSHOT_GUIDE.md"
echo "2. Run: mvn test"
echo "3. Organize screenshots in 05_Screenshots folder"
echo ""
