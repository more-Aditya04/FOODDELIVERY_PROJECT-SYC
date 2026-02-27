-- Add owner_id column to restaurants table
-- This links each restaurant to its owner (user)

USE fooddelivery;

-- Add the owner_id column
ALTER TABLE restaurant 
ADD COLUMN owner_id BIGINT AFTER is_active;

-- Add index for faster queries
CREATE INDEX idx_restaurant_owner_id ON restaurant(owner_id);

-- Optional: Add foreign key constraint (if users table exists in same database)
-- ALTER TABLE restaurant 
-- ADD CONSTRAINT fk_restaurant_owner 
-- FOREIGN KEY (owner_id) REFERENCES users(id) 
-- ON DELETE SET NULL;

-- Verify the change
DESCRIBE restaurant;

SELECT 'owner_id column added successfully to restaurant table' AS status;
