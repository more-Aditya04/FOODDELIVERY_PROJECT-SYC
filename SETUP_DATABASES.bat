@echo off
echo ========================================
echo Creating MySQL Databases
echo ========================================
echo.

echo This script will create all required databases for the Food Delivery System.
echo.
echo MySQL credentials:
echo Username: root
echo Password: root
echo.

pause

echo.
echo Creating databases...
echo.

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS fooddelivery;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] fooddelivery database created
) else (
    echo [ERROR] Failed to create fooddelivery database
    echo Please check if MySQL is running and password is correct
    pause
    exit /b 1
)

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS food_db;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] food_db database created
) else (
    echo [ERROR] Failed to create food_db database
)

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS order_db;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] order_db database created
) else (
    echo [ERROR] Failed to create order_db database
)

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS payment_db;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] payment_db database created
) else (
    echo [ERROR] Failed to create payment_db database
)

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS delivery_db;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] delivery_db database created
) else (
    echo [ERROR] Failed to create delivery_db database
)

echo.
echo ========================================
echo Verifying databases...
echo ========================================
echo.

mysql -u root -proot -e "SHOW DATABASES;" 2>nul

echo.
echo ========================================
echo Database setup complete!
echo ========================================
echo.
echo You can now start the services using:
echo START_SERVICES_STEP_BY_STEP.bat
echo.

pause
