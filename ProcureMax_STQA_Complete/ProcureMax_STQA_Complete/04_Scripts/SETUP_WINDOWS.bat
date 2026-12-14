@echo off
REM =====================================================
REM PROCUREMAX STQA PROJECT - AUTOMATED SETUP (WINDOWS)
REM This script automates everything except screenshots
REM =====================================================

echo.
echo ============================================
echo PROCUREMAX STQA - WINDOWS SETUP
echo ============================================
echo.

REM Step 1: Verify Java Installation
echo [STEP 1] Checking Java Installation...
java -version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Java not found. Please install JDK 11+
    echo Download from: https://www.oracle.com/java/technologies/downloads/
    pause
    exit /b 1
) else (
    echo SUCCESS: Java is installed
    java -version
    echo.
)

REM Step 2: Verify Maven Installation
echo [STEP 2] Checking Maven Installation...
mvn -version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Maven not found. Please install Maven 3.6+
    echo Download from: https://maven.apache.org/download.cgi
    pause
    exit /b 1
) else (
    echo SUCCESS: Maven is installed
    mvn -version
    echo.
)

REM Step 3: Verify Chrome Installation
echo [STEP 3] Checking Chrome Installation...
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    echo SUCCESS: Chrome is installed
    echo.
) else (
    echo WARNING: Chrome not found in default location
    echo If Chrome is installed elsewhere, tests may still work
    echo WebDriverManager will auto-download Chrome Driver
    echo.
)

REM Step 4: Download Maven Dependencies
echo [STEP 4] Downloading Maven Dependencies...
echo This may take 2-3 minutes...
cd /d "%~dp0..\..\02_Code"
call mvn clean install
if errorlevel 1 (
    echo ERROR: Maven dependency download failed
    pause
    exit /b 1
) else (
    echo SUCCESS: Dependencies downloaded
    echo.
)

REM Step 5: Create Screenshots Folders
echo [STEP 5] Creating Screenshots Folder Structure...
cd /d "%~dp0..\05_Screenshots"
mkdir Setup Code_Implementation App_Screens Test_Execution Results
echo SUCCESS: Screenshot folders created
echo.

REM Step 6: Display Project Structure
echo [STEP 6] Project Structure Created:
echo.
cd /d "%~dp0..\.."
tree /L 2 /A

echo.
echo ============================================
echo SETUP COMPLETE!
echo ============================================
echo.
echo NEXT STEPS:
echo 1. Take screenshots per SCREENSHOT_GUIDE.md
echo 2. Run: mvn test
echo 3. Organize screenshots in 05_Screenshots folder
echo.
pause
