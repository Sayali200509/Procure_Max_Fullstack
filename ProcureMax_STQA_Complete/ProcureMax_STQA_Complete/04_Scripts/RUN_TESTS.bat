@echo off
REM =====================================================
REM PROCUREMAX STQA - AUTOMATED TEST EXECUTION
REM Run this AFTER setup is complete
REM =====================================================

setlocal enabledelayedexpansion

echo.
echo ============================================
echo PROCUREMAX STQA - TEST EXECUTION
echo ============================================
echo.

REM Step 1: Navigate to Code Folder
cd /d "%~dp0..\..\02_Code"
if not exist "pom.xml" (
    echo ERROR: pom.xml not found!
    echo Make sure you're in the correct directory
    pause
    exit /b 1
)

REM Step 2: Run Tests
echo [STEP 1] Starting Maven Test Execution...
echo This will:
echo  - Compile the test code
echo  - Download WebDriver if needed
echo  - Open Chrome browser
echo  - Execute all 42 test cases
echo  - Generate test report
echo.
echo IMPORTANT: Chrome will open automatically. Let tests run.
echo DO NOT close the browser until tests complete.
echo.
pause

REM Run tests
call mvn clean test

if errorlevel 1 (
    echo.
    echo ERROR: Tests failed or had errors
    echo Check console output above for details
) else (
    echo.
    echo ============================================
    echo TEST EXECUTION COMPLETE!
    echo ============================================
    echo.
    echo Test Report Location:
    echo   target/surefire-reports/index.html
    echo.
)

echo.
echo NEXT: Take screenshots of:
echo  - Console output (above)
echo  - Test report (open target/surefire-reports/index.html)
echo.
pause
