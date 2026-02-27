@echo off
echo ========================================
echo Adding owner_id to restaurants table
echo ========================================
echo.

echo Running SQL migration...
mysql -u root -proot < ADD_OWNER_ID_TO_RESTAURANTS.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Migration completed successfully!
    echo ========================================
    echo.
    echo The owner_id column has been added to the restaurant table.
    echo You can now restart your backend services.
) else (
    echo.
    echo ========================================
    echo Migration failed!
    echo ========================================
    echo.
    echo Please check:
    echo 1. MySQL is running
    echo 2. Password is correct (currently set to 'root')
    echo 3. Database 'fooddelivery' exists
)

echo.
pause
