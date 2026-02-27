-- ========================================
-- Fix Owner-Restaurant Relationship
-- ========================================

USE fooddelivery;

-- Step 1: Check current state
SELECT '=== CURRENT STATE ===' AS status;
SELECT 'Restaurants:' AS info;
SELECT id, name, owner_id, is_active FROM restaurant;

SELECT 'Users (Owners):' AS info;
SELECT id, full_name, email FROM users;

SELECT 'Orders:' AS info;
SELECT id, restaurant_id, customer_id, order_status, total_amount FROM orders LIMIT 10;

-- Step 2: Add owner_id column if it doesn't exist
SELECT '=== ADDING OWNER_ID COLUMN ===' AS status;

-- Check if column exists
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = 'fooddelivery' 
    AND TABLE_NAME = 'restaurant' 
    AND COLUMN_NAME = 'owner_id'
);

-- Add column if it doesn't exist
SET @sql = IF(@col_exists = 0,
    'ALTER TABLE restaurant ADD COLUMN owner_id BIGINT AFTER is_active',
    'SELECT "owner_id column already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Step 3: Assign restaurants to owners
SELECT '=== ASSIGNING RESTAURANTS TO OWNERS ===' AS status;

-- IMPORTANT: Modify these assignments based on your actual data
-- Replace the user IDs and restaurant IDs with your actual values

-- Example: Assign first 2 restaurants to first user
UPDATE restaurant 
SET owner_id = (SELECT id FROM users ORDER BY id LIMIT 1) 
WHERE id IN (
    SELECT id FROM (
        SELECT id FROM restaurant ORDER BY id LIMIT 2
    ) AS temp
) AND owner_id IS NULL;

-- If you have specific assignments, use these instead:
-- UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);  -- User 1 owns restaurants 1, 2
-- UPDATE restaurant SET owner_id = 2 WHERE id IN (3, 4);  -- User 2 owns restaurants 3, 4

-- Step 4: Verify the changes
SELECT '=== VERIFICATION ===' AS status;

SELECT 'Restaurants with owners:' AS info;
SELECT 
    r.id,
    r.name,
    r.owner_id,
    u.full_name as owner_name,
    u.email as owner_email,
    r.is_active
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id
ORDER BY r.owner_id, r.id;

SELECT 'Restaurants without owners:' AS info;
SELECT id, name FROM restaurant WHERE owner_id IS NULL;

SELECT 'Summary by owner:' AS info;
SELECT 
    u.id as owner_id,
    u.full_name as owner_name,
    u.email,
    COUNT(r.id) as restaurant_count
FROM users u
LEFT JOIN restaurant r ON u.id = r.owner_id
GROUP BY u.id, u.full_name, u.email
ORDER BY u.id;

-- Step 5: Create index for performance
SELECT '=== CREATING INDEX ===' AS status;

SET @index_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.STATISTICS 
    WHERE TABLE_SCHEMA = 'fooddelivery' 
    AND TABLE_NAME = 'restaurant' 
    AND INDEX_NAME = 'idx_restaurant_owner_id'
);

SET @sql = IF(@index_exists = 0,
    'CREATE INDEX idx_restaurant_owner_id ON restaurant(owner_id)',
    'SELECT "Index already exists" AS status'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

SELECT '=== COMPLETE ===' AS status;
SELECT 'Run this query to get restaurant IDs for each owner:' AS info;
SELECT 
    owner_id,
    GROUP_CONCAT(id ORDER BY id) as restaurant_ids
FROM restaurant
WHERE owner_id IS NOT NULL
GROUP BY owner_id;
