@echo off
echo ========================================
echo Owner System Database Diagnostic
echo ========================================
echo.
echo This will check:
echo - Restaurant table structure
echo - Owner assignments
echo - Order data
echo.
pause

mysql -u root -proot -e "USE fooddelivery; DESCRIBE restaurant;" 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Cannot connect to MySQL or database doesn't exist
    echo Please check:
    echo 1. MySQL is running
    echo 2. Password is 'root'
    echo 3. Database 'fooddelivery' exists
    pause
    exit /b 1
)

echo.
echo === RESTAURANT TABLE STRUCTURE ===
mysql -u root -proot -e "USE fooddelivery; DESCRIBE restaurant;"

echo.
echo === CHECKING OWNER_ID COLUMN ===
mysql -u root -proot -e "USE fooddelivery; SHOW COLUMNS FROM restaurant LIKE 'owner_id';"

echo.
echo === USERS (OWNERS) ===
mysql -u root -proot -e "USE fooddelivery; SELECT id, full_name, email FROM users ORDER BY id;"

echo.
echo === RESTAURANTS ===
mysql -u root -proot -e "USE fooddelivery; SELECT id, name, owner_id, is_active FROM restaurant ORDER BY id;"

echo.
echo === RESTAURANTS WITHOUT OWNERS ===
mysql -u root -proot -e "USE fooddelivery; SELECT COUNT(*) as count FROM restaurant WHERE owner_id IS NULL;"

echo.
echo === OWNER-RESTAURANT SUMMARY ===
mysql -u root -proot -e "USE fooddelivery; SELECT u.id as owner_id, u.full_name, COUNT(r.id) as restaurant_count, GROUP_CONCAT(r.id) as restaurant_ids FROM users u LEFT JOIN restaurant r ON u.id = r.owner_id GROUP BY u.id, u.full_name ORDER BY u.id;"

echo.
echo === RECENT ORDERS ===
mysql -u root -proot -e "USE fooddelivery; SELECT id, restaurant_id, customer_id, order_status, payment_status, total_amount FROM orders ORDER BY created_at DESC LIMIT 5;"

echo.
echo ========================================
echo Diagnostic Complete!
echo ========================================
echo.
echo If you see restaurants without owner_id:
echo 1. Run ASSIGN_RESTAURANTS.bat
echo 2. Edit ASSIGN_RESTAURANTS_TO_OWNERS.sql
echo 3. Assign restaurants to owners
echo.
pause
