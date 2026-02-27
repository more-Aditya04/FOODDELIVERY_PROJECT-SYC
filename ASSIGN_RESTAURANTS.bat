@echo off
echo ========================================
echo Assign Restaurants to Owners
echo ========================================
echo.
echo This script will show you:
echo 1. All users (owners)
echo 2. All restaurants
echo 3. Current assignments
echo.
echo You will then need to edit ASSIGN_RESTAURANTS_TO_OWNERS.sql
echo to uncomment and modify the assignment statements.
echo.
pause

echo Running SQL script...
mysql -u root -proot < ASSIGN_RESTAURANTS_TO_OWNERS.sql

echo.
echo ========================================
echo Script completed!
echo ========================================
echo.
echo Next steps:
echo 1. Review the output above
echo 2. Edit ASSIGN_RESTAURANTS_TO_OWNERS.sql
echo 3. Uncomment and modify the UPDATE statements
echo 4. Run this batch file again
echo.
pause
