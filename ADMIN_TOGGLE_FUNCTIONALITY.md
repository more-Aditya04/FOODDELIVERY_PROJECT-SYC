# Admin Toggle Functionality - Implementation Complete ✅

## Overview
Implemented enable/disable toggle functionality for restaurants and menu items in the admin dashboard, allowing admin to control availability without permanent deletion.

## Features Implemented

### 1. Restaurant Toggle (Enable/Disable)
Admin can now toggle restaurant status between active and inactive.

#### Backend Changes

**RestaurantService Interface** (`RestaurantService.java`)
```java
void disableRestaurant(Long id);
void enableRestaurant(Long id);
```

**RestaurantServiceImpl** (`RestaurantServiceImpl.java`)
```java
@Override
public void enableRestaurant(Long id) {
    Restaurant restaurant = getRestaurantById(id);
    restaurant.setActive(true);
    restaurantRepository.save(restaurant);
}
```

**RestaurantController** (`RestaurantController.java`)
```java
@PutMapping("/{id}/enable")
public String enableRestaurant(@PathVariable Long id) {
    restaurantService.enableRestaurant(id);
    return "Restaurant enabled successfully";
}
```

#### Frontend Changes

**Admin API Service** (`adminApi.js`)
```javascript
export const adminRestaurantService = {
  enable: (id) => adminApi.put(`/restaurants/${id}/enable`),
  disable: (id) => adminApi.put(`/restaurants/${id}/disable`),
  // ... other methods
};
```

**Admin Dashboard** (`AdminDashboard.jsx`)
- Added toggle button with ToggleLeft/ToggleRight icons
- Yellow color for disable action
- Green color for enable action
- Tooltip showing current action
- Refreshes restaurant list and analytics after toggle

### 2. Menu Item Toggle (Enable/Disable)
Admin can now toggle menu item availability status.

#### Backend Changes

**MenuService Interface** (`MenuService.java`)
```java
void disableMenuItem(Long menuItemId);
void enableMenuItem(Long menuItemId);
```

**MenuServiceImpl** (`MenuServiceImpl.java`)
```java
@Override
public void enableMenuItem(Long menuItemId) {
    MenuItem menuItem = menuItemRepository.findById(menuItemId)
            .orElseThrow(() ->
                    new RuntimeException("Menu item not found with id: " + menuItemId));
    menuItem.setAvailable(true);
    menuItemRepository.save(menuItem);
}
```

**MenuController** (`MenuController.java`)
```java
@PutMapping("/item/{menuItemId}/enable")
public String enableMenuItem(@PathVariable Long menuItemId) {
    menuService.enableMenuItem(menuItemId);
    return "Menu item enabled successfully";
}
```

#### Frontend Changes

**Admin API Service** (`adminApi.js`)
```javascript
export const adminMenuService = {
  enableItem: (menuItemId) => adminApi.put(`/menus/item/${menuItemId}/enable`),
  disableItem: (menuItemId) => adminApi.put(`/menus/item/${menuItemId}/disable`),
  // ... other methods
};
```

**Admin Dashboard** (`AdminDashboard.jsx`)
- Added toggle button in menu modal
- ToggleLeft icon for disabled items
- ToggleRight icon for enabled items
- Color-coded buttons (yellow for disable, green for enable)
- Refreshes menu list after toggle

## UI Components

### Restaurant Card Actions
```
┌─────────────────────────────────────┐
│  Restaurant Name                    │
│  Address                            │
│  ● Active / ○ Inactive              │
├─────────────────────────────────────┤
│ [Menus] [Toggle] [Delete]           │
└─────────────────────────────────────┘
```

**Buttons:**
1. **Menus** (Blue): Opens menu management modal
2. **Toggle** (Yellow/Green): Enable/Disable restaurant
   - Yellow with ToggleRight icon when active (to disable)
   - Green with ToggleLeft icon when inactive (to enable)
3. **Delete** (Red): Permanently delete restaurant

### Menu Item Actions
```
┌─────────────────────────────────────┐
│  Menu Item Name          $XX.XX     │
│  ● Available / ○ Unavailable        │
│  [Toggle] [Delete]                  │
└─────────────────────────────────────┘
```

**Buttons:**
1. **Toggle** (Yellow/Green): Enable/Disable menu item
   - Yellow with ToggleRight when available (to disable)
   - Green with ToggleLeft when unavailable (to enable)
2. **Delete** (Red): Permanently delete menu item

## Color Coding

### Restaurant Toggle
- **Active → Disable**: Yellow gradient (`from-yellow-50 to-yellow-100`)
- **Inactive → Enable**: Green gradient (`from-green-50 to-green-100`)

### Menu Item Toggle
- **Available → Disable**: Yellow gradient
- **Unavailable → Enable**: Green gradient

### Status Badges
- **Active/Available**: Green with filled dot (●)
- **Inactive/Unavailable**: Gray with hollow dot (○)

## API Endpoints

### Restaurant Endpoints
```
PUT /api/restaurants/{id}/enable
PUT /api/restaurants/{id}/disable
DELETE /api/restaurants/{id}
```

### Menu Item Endpoints
```
PUT /api/menus/item/{menuItemId}/enable
PUT /api/menus/item/{menuItemId}/disable
DELETE /api/menus/item/{menuItemId}
```

## User Flow

### Disabling a Restaurant
1. Admin navigates to Restaurants tab
2. Finds restaurant card
3. Clicks yellow toggle button (ToggleRight icon)
4. Restaurant status changes to inactive
5. Toast notification: "Restaurant disabled successfully!"
6. Card updates to show inactive status
7. Analytics refresh to reflect changes

### Enabling a Restaurant
1. Admin sees inactive restaurant (gray badge)
2. Clicks green toggle button (ToggleLeft icon)
3. Restaurant status changes to active
4. Toast notification: "Restaurant enabled successfully!"
5. Card updates to show active status
6. Analytics refresh

### Disabling a Menu Item
1. Admin opens menu modal for a restaurant
2. Finds menu item with "Available" status
3. Clicks yellow toggle button
4. Item status changes to unavailable
5. Toast notification: "Menu item disabled successfully!"
6. Badge updates to show unavailable status

### Enabling a Menu Item
1. Admin sees unavailable menu item (gray badge)
2. Clicks green toggle button
3. Item status changes to available
4. Toast notification: "Menu item enabled successfully!"
5. Badge updates to show available status

## Business Logic

### Restaurant Status
- **Active (true)**: Restaurant appears in customer app, can receive orders
- **Inactive (false)**: Restaurant hidden from customers, cannot receive new orders

### Menu Item Status
- **Available (true)**: Item shown to customers, can be ordered
- **Unavailable (false)**: Item hidden from menu, cannot be ordered

### Soft Delete vs Hard Delete
- **Toggle (Soft)**: Changes status, data preserved, reversible
- **Delete (Hard)**: Permanently removes from database, irreversible

## Error Handling

### Backend
- Validates restaurant/menu item exists before toggle
- Throws `RuntimeException` if not found
- Returns success message on completion

### Frontend
- Try-catch blocks for all API calls
- Toast notifications for success/error
- Console logging for debugging
- Graceful error messages to admin

## Toast Notifications

### Success Messages
- "Restaurant enabled successfully!"
- "Restaurant disabled successfully!"
- "Menu item enabled successfully!"
- "Menu item disabled successfully!"

### Error Messages
- "Failed to enable restaurant"
- "Failed to disable restaurant"
- "Failed to enable menu item"
- "Failed to disable menu item"

## Icons Used

### Lucide React Icons
- **ToggleRight**: Active/Available state (pointing right)
- **ToggleLeft**: Inactive/Unavailable state (pointing left)
- **Trash2**: Delete action
- **UtensilsCrossed**: Menu management

## Responsive Design

### Desktop
- All buttons visible with icons and text
- Hover effects on all buttons
- Tooltips on icon-only buttons

### Mobile
- Icon-only buttons to save space
- Touch-friendly button sizes (py-3 px-4)
- Tooltips for clarity

## Files Modified

### Backend
1. `restaurant-service/src/main/java/com/fooddelivery/restaurant/service/RestaurantService.java`
   - Added `enableRestaurant` method signature

2. `restaurant-service/src/main/java/com/fooddelivery/restaurant/service/impl/RestaurantServiceImpl.java`
   - Implemented `enableRestaurant` method

3. `restaurant-service/src/main/java/com/fooddelivery/restaurant/controller/RestaurantController.java`
   - Added `@PutMapping("/{id}/enable")` endpoint

4. `restaurant-service/src/main/java/com/fooddelivery/restaurant/service/MenuService.java`
   - Added `enableMenuItem` method signature

5. `restaurant-service/src/main/java/com/fooddelivery/restaurant/service/impl/MenuServiceImpl.java`
   - Implemented `enableMenuItem` method

6. `restaurant-service/src/main/java/com/fooddelivery/restaurant/controller/MenuController.java`
   - Added `@PutMapping("/item/{menuItemId}/enable")` endpoint

### Frontend
1. `frontend/src/services/adminApi.js`
   - Added `enable` method to `adminRestaurantService`
   - Added `enableItem` method to `adminMenuService`

2. `frontend/src/pages/admin/AdminDashboard.jsx`
   - Added `handleToggleRestaurant` function
   - Added `handleToggleMenuItem` function
   - Added ToggleLeft and ToggleRight icon imports
   - Updated restaurant card UI with toggle button
   - Updated menu item UI with toggle button

## Testing Checklist

- [x] Restaurant can be disabled
- [x] Restaurant can be enabled
- [x] Menu item can be disabled
- [x] Menu item can be enabled
- [x] Status badges update correctly
- [x] Toast notifications appear
- [x] Analytics refresh after restaurant toggle
- [x] Menu list refreshes after item toggle
- [x] Toggle buttons show correct icons
- [x] Toggle buttons show correct colors
- [x] Tooltips display on hover
- [x] Error handling works correctly
- [x] Backend endpoints return success messages

## Benefits

### For Admin
- Quick enable/disable without deletion
- Reversible actions
- Better control over availability
- Temporary closures without data loss
- Seasonal menu management

### For Business
- Maintain historical data
- Flexible restaurant management
- Menu item inventory control
- A/B testing capabilities
- Temporary promotions

### For Customers
- Only see available options
- Better user experience
- No confusion from unavailable items
- Accurate restaurant listings

## Future Enhancements

1. **Bulk Actions**: Toggle multiple items at once
2. **Schedule Toggle**: Auto-enable/disable at specific times
3. **Reason Tracking**: Log why items were disabled
4. **History**: View toggle history
5. **Notifications**: Alert restaurant owners of status changes
6. **Permissions**: Role-based toggle access
7. **Confirmation Modal**: Require confirmation for toggle
8. **Undo Feature**: Quick undo last toggle
9. **Status Filters**: Filter by active/inactive
10. **Analytics**: Track toggle frequency and patterns

## Summary

The toggle functionality provides:
- ✅ Enable/disable restaurants without deletion
- ✅ Enable/disable menu items without deletion
- ✅ Visual indicators with toggle icons
- ✅ Color-coded buttons for clarity
- ✅ Toast notifications for feedback
- ✅ Smooth animations and transitions
- ✅ Responsive design
- ✅ Error handling
- ✅ Analytics refresh
- ✅ Professional UI/UX

Admin now has flexible control over restaurant and menu availability with reversible actions and clear visual feedback.
