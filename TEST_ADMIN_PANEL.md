# Quick Test Guide - Admin Panel

## Prerequisites
- Backend services running (API Gateway on 9090)
- Frontend running (on 5173)

---

## Quick Test Scenario

### 1. Create Admin Account (2 minutes)

**URL**: http://localhost:5173/admin/signup

**Test Data**:
```
Restaurant Name: Pizza Palace
Email: admin@pizzapalace.com
Phone: 9876543210
Address: 123 Main Street, Downtown
Password: admin123
Confirm Password: admin123
```

**Expected**: Redirected to dashboard with success toast

---

### 2. Add First Restaurant (1 minute)

**From Dashboard**:
1. Click "Add Restaurant" button
2. Fill form:
   ```
   Name: Italian Bistro
   Address: 456 Oak Avenue, City Center
   ```
3. Click "Add Restaurant"

**Expected**: Restaurant card appears in grid

---

### 3. Add Menu Items (3 minutes)

**Click "Menus" on Italian Bistro card**:

Add these items one by one:

**Item 1**:
```
Name: Margherita Pizza
Price: 12.99
Available: ✓
```

**Item 2**:
```
Name: Pepperoni Pizza
Price: 14.99
Available: ✓
```

**Item 3**:
```
Name: Caesar Salad
Price: 8.99
Available: ✓
```

**Item 4**:
```
Name: Garlic Bread
Price: 5.99
Available: ✓
```

**Item 5**:
```
Name: Tiramisu
Price: 6.99
Available: ✓
```

**Expected**: All items appear in the menu list

---

### 4. Add Second Restaurant (2 minutes)

**From Dashboard**:
1. Click "Add Restaurant"
2. Fill form:
   ```
   Name: Burger House
   Address: 789 Elm Street, Westside
   ```
3. Click "Add Restaurant"

**Click "Menus" on Burger House**:

**Item 1**:
```
Name: Classic Burger
Price: 9.99
Available: ✓
```

**Item 2**:
```
Name: Cheese Burger
Price: 10.99
Available: ✓
```

**Item 3**:
```
Name: French Fries
Price: 3.99
Available: ✓
```

**Item 4**:
```
Name: Milkshake
Price: 4.99
Available: ✓
```

---

### 5. Verify on Customer Side (1 minute)

**Open new tab**: http://localhost:5173/restaurants

**Expected**:
- See "Italian Bistro" and "Burger House"
- Click on "Italian Bistro"
- See all 5 menu items with prices
- Go back and click "Burger House"
- See all 4 menu items with prices

---

### 6. Test Delete Operations (1 minute)

**Back to Admin Dashboard**:

1. In "Italian Bistro" menus, delete "Tiramisu"
   - **Expected**: Item removed from list

2. Delete "Burger House" restaurant
   - **Expected**: Restaurant card removed from grid

3. Verify on customer side
   - **Expected**: "Burger House" no longer appears

---

### 7. Test Logout and Login (1 minute)

1. Click "Logout" button
   - **Expected**: Redirected to login page

2. Login again:
   ```
   Email or Phone: admin@pizzapalace.com
   Password: admin123
   ```
   - **Expected**: Back to dashboard with all data intact

---

## Total Test Time: ~11 minutes

---

## Expected Final State

### Admin Dashboard Should Show:
- 1 Restaurant: "Italian Bistro"
- Italian Bistro has 4 menu items (Tiramisu deleted)

### Customer View Should Show:
- 1 Restaurant: "Italian Bistro"
- 4 menu items when clicked

---

## Troubleshooting

### Issue: Can't signup
- Check if Restaurant Service is running
- Check browser console for errors
- Verify API Gateway is accessible

### Issue: Restaurants not appearing
- Check if data was saved (refresh page)
- Check browser console
- Verify Restaurant Service in Eureka

### Issue: Menu items not saving
- Ensure restaurant ID is valid
- Check Menu Service is running
- Verify price is a number

---

## API Calls Made During Test

```
POST /api/restaurants/register (signup)
POST /api/auth/login (login)
GET /api/restaurants (load restaurants)
POST /api/restaurants (add restaurant)
GET /api/menus/{restaurantId} (load menus)
POST /api/menus/{restaurantId} (add menu item)
DELETE /api/menus/item/{menuItemId} (delete menu item)
DELETE /api/restaurants/{id} (delete restaurant)
```

---

## Success Indicators

✅ Admin can signup and login  
✅ Admin can add restaurants  
✅ Admin can add menu items  
✅ Admin can delete menu items  
✅ Admin can delete restaurants  
✅ Changes reflect on customer side  
✅ UI is responsive and smooth  
✅ Toast notifications appear  
✅ Loading states work  
✅ Logout works properly  

---

**Test Status**: Ready to Execute  
**Estimated Time**: 11 minutes  
**Difficulty**: Easy
