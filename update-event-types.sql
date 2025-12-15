-- Update work orders: 50% photo, 50% video
-- Events with even IDs will be photo, odd IDs will be video

-- Set photo type for even IDs
UPDATE work_orders 
SET main_resource_type = 'photo'
WHERE id % 2 = 0;

-- Set video type for odd IDs  
UPDATE work_orders 
SET main_resource_type = 'video'
WHERE id % 2 = 1;

-- Verify the distribution
SELECT main_resource_type, COUNT(*) as count 
FROM work_orders 
GROUP BY main_resource_type;
