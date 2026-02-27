-- ========================================
-- Assign Restaurants to Owners
-- ========================================
-- This script helps you assign existing restaurants to owners

USE fooddelivery;

-- Step 1: View current users (owners)
SELECT '=== CURRENT USERS (OWNERS) ===' AS info;
SELECT id, full_name, email, phone FROM users ORDER BY id;

-- Step 2: View current restaurants
SELECT '=== CURRENT RESTAURANTS ===' AS info;
SELECT id, name, address, owner_id, is_active FROM restaurant ORDER BY id;

-- Step 3: View current orders
SELECT '=== CURRENT ORDERS ===' AS info;
SELECT id, restaurant_id, customer_id, order_status, payment_status, total_amount 
FROM orders 
ORDER BY created_at DESC 
LIMIT 10;

-- ========================================
-- ASSIGNMENT INSTRUCTIONS
-- ========================================
-- Look at the output above and decide which restaurants belong to which owner
-- Then uncomment and modify the UPDATE statements below

-- Example: If user ID 1 (John) should own restaurants 1 and 2:
-- UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);

-- Example: If user ID 2 (Jane) should own restaurant 3:
-- UPDATE restaurant SET owner_id = 2 WHERE id = 3;

-- ========================================
-- QUICK ASSIGNMENT OPTIONS
-- ========================================

-- Option A: Assign ALL restaurants to the FIRST user (for testing)
-- Uncomment the line below to use this option:
-- UPDATE restaurant SET owner_id = (SELECT MIN(id) FROM users) WHERE owner_id IS NULL;

-- Option B: Assign restaurants evenly among users (for testing)
-- This will distribute restaurants round-robin style
-- Uncomment the lines below to use this option:
/*
SET @user_count = (SELECT COUNT(*) FROM users);
UPDATE restaurant r
SET owner_id = (
    SELECT id FROM users 
    ORDER BY id 
    LIMIT 1 OFFSET (r.id - 1) % @user_count
)
WHERE owner_id IS NULL;
*/

-- Option C: Manual assignment (RECOMMENDED for production)
-- Uncomment and modify these lines based on your actual data:
/*
-- User 1 owns restaurants 1 and 2
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);

-- User 2 owns restaurant 3
UPDATE restaurant SET owner_id = 2 WHERE id = 3;

-- Add more assignments as needed
*/

-- ========================================
-- VERIFICATION
-- ========================================
-- After running your assignments, check the results:

SELECT '=== VERIFICATION: RESTAURANTS WITH OWNERS ===' AS info;
SELECT 
    r.id as restaurant_id,
    r.name as restaurant_name,
    r.address,
    r.owner_id,
    u.full_name as owner_name,
    u.email as owner_email,
    r.is_active
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id
ORDER BY r.owner_id, r.id;

SELECT '=== SUMMARY BY OWNER ===' AS info;
SELECT 
    u.id as owner_id,
    u.full_name as owner_name,
    u.email,
    COUNT(r.id) as restaurant_count,
    GROUP_CONCAT(r.id ORDER BY r.id) as restaurant_ids,
    GROUP_CONCAT(r.name ORDER BY r.id SEPARATOR ', ') as restaurant_names
FROM users u
LEFT JOIN restaurant r ON u.id = r.owner_id
GROUP BY u.id, u.full_name, u.email
ORDER BY u.id;

SELECT '=== RESTAURANTS WITHOUT OWNERS ===' AS info;
SELECT id, name, address 
FROM restaurant 
WHERE owner_id IS NULL;

-- ========================================
-- ORDERS BY RESTAURANT
-- ========================================
SELECT '=== ORDERS BY RESTAURANT ===' AS info;
SELECT 
    r.id as restaurant_id,
    r.name as restaurant_name,
    r.owner_id,
    u.full_name as owner_name,
    COUNT(o.id) as total_orders,
    SUM(CASE WHEN o.payment_status = 'COMPLETED' THEN o.total_amount ELSE 0 END) as total_revenue
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id
LEFT JOIN orders o ON r.id = o.restaurant_id
GROUP BY r.id, r.name, r.owner_id, u.full_name
ORDER BY r.owner_id, r.id;
