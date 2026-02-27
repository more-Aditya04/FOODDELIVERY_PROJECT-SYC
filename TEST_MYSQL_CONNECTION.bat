@echo off
echo ========================================
echo MySQL Connection Tester
echo ========================================
echo.

echo This script will help you find the correct MySQL password.
echo.

echo Testing common passwords...
echo.

echo [1/5] Testing password: (empty)
mysql -u root -e "SELECT 'SUCCESS' as Result;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] MySQL password is EMPTY
    echo.
    echo Update all configuration files to use empty password
    pause
    exit /b 0
)

echo [2/5] Testing password: root
mysql -u root -proot -e "SELECT 'SUCCESS' as Result;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] MySQL password is: root
    echo.
    echo Configuration files are already set to: root
    echo You can now run: START_SERVICES_STEP_BY_STEP.bat
    pause
    exit /b 0
)

echo [3/5] Testing password: 12345678
mysql -u root -p12345678 -e "SELECT 'SUCCESS' as Result;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] MySQL password is: 12345678
    echo.
    echo Configuration files are already updated to: 12345678
    echo You can now run: START_SERVICES_STEP_BY_STEP.bat
    pause
    exit /b 0
)

echo [4/5] Testing password: password
mysql -u root -ppassword -e "SELECT 'SUCCESS' as Result;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] MySQL password is: password
    echo.
    echo Please update all configuration files to use: password
    echo See: FIX_MYSQL_PASSWORD.md
    pause
    exit /b 0
)

echo [5/5] Testing password: admin
mysql -u root -padmin -e "SELECT 'SUCCESS' as Result;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] MySQL password is: admin
    echo.
    echo Please update all configuration files to use: admin
    echo See: FIX_MYSQL_PASSWORD.md
    pause
    exit /b 0
)

echo.
echo ========================================
echo [FAILED] Could not connect to MySQL
echo ========================================
echo.
echo None of the common passwords worked.
echo.
echo Please check:
echo 1. Is MySQL running?
echo 2. What is your MySQL root password?
echo 3. Can you connect using MySQL Workbench or phpMyAdmin?
echo.
echo Once you know the password, update the configuration files.
echo See: FIX_MYSQL_PASSWORD.md for instructions.
echo.

pause
