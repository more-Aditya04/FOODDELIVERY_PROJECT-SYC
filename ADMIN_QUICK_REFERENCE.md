# Admin Panel - Quick Reference Card

## 🚀 Quick Access

| Action | URL |
|--------|-----|
| Admin Signup | http://localhost:5173/admin/signup |
| Admin Login | http://localhost:5173/admin/login |
| Admin Dashboard | http://localhost:5173/admin/dashboard |

---

## 📝 Signup Form

```
┌─────────────────────────────────────┐
│      ADMIN REGISTRATION             │
├─────────────────────────────────────┤
│                                     │
│  Full Name:    [John Smith      ]  │
│  Email:        [admin@example.com]  │
│  Phone:        [9876543210      ]  │
│  Password:     [••••••••        ]  │
│  Confirm Pass: [••••••••        ]  │
│                                     │
│  [Create Admin Account]             │
│                                     │
│  Already have account? Sign in      │
└─────────────────────────────────────┘
```

**Fields:**
- ✅ Full Name (required)
- ✅ Email (required, valid format)
- ✅ Phone (required, 10 digits)
- ✅ Password (required, min 6 chars)
- ✅ Confirm Password (required, must match)

---

## 🔐 Login Form

```
┌─────────────────────────────────────┐
│         ADMIN LOGIN                 │
├─────────────────────────────────────┤
│                                     │
│  Email:    [admin@example.com   ]  │
│  Password: [••••••••            ]  │
│                                     │
│  [Sign In]                          │
│                                     │
│  Don't have account? Sign up        │
└─────────────────────────────────────┘
```

**Fields:**
- ✅ Email (required)
- ✅ Password (required)

---

## 🎯 Test Credentials

### Quick Test Admin
```
Full Name: Test Admin
Email: test@admin.com
Phone: 1234567890
Password: admin123
```

### Login With
```
Email: test@admin.com
Password: admin123
```

---

## 📊 After Login - Dashboard Features

### Restaurant Management
- ➕ Add Restaurant (name + address)
- 👁️ View All Restaurants
- 🗑️ Delete Restaurant

### Menu Management
- ➕ Add Menu Items (name, price, availability)
- 👁️ View Menu Items
- 🗑️ Delete Menu Items

---

## 🔄 Complete Flow

```
1. SIGNUP
   ↓
   Fill: Name, Email, Phone, Password
   ↓
   Click "Create Admin Account"
   ↓
   Auto Login → Dashboard

2. ADD RESTAURANT
   ↓
   Click "Add Restaurant"
   ↓
   Fill: Name, Address
   ↓
   Restaurant appears in grid

3. ADD MENU
   ↓
   Click "Menus" on restaurant
   ↓
   Fill: Item Name, Price, Available
   ↓
   Menu item appears in list

4. VERIFY
   ↓
   Open customer view
   ↓
   See restaurant and menu items
```

---

## 💡 Pro Tips

1. **Password Visibility**: Click the eye icon to show/hide password
2. **Quick Navigation**: Use the links at bottom of forms
3. **Toast Notifications**: Watch for success/error messages
4. **Auto-Save**: Changes are saved immediately
5. **Logout**: Click logout button in dashboard header

---

## ⚡ Keyboard Shortcuts

- `Tab` - Move to next field
- `Shift + Tab` - Move to previous field
- `Enter` - Submit form
- `Esc` - Close modals

---

## 🎨 Visual Indicators

| Color | Meaning |
|-------|---------|
| 🟣 Purple | Admin theme |
| 🟢 Green | Active/Available |
| 🔴 Red | Delete/Inactive |
| 🔵 Blue | Menu actions |

---

## 📱 Responsive Design

- ✅ Desktop (1920px+)
- ✅ Laptop (1024px+)
- ✅ Tablet (768px+)
- ✅ Mobile (320px+)

---

## 🔒 Security Features

- ✅ JWT Token Authentication
- ✅ Password Encryption
- ✅ Protected Routes
- ✅ Auto Logout on 401
- ✅ Separate Token Storage

---

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Can't signup | Check backend is running |
| Can't login | Verify email and password |
| No restaurants | Add one using "Add Restaurant" |
| Menu not saving | Check restaurant ID is valid |

---

## 📞 Quick Checks

Before using admin panel:

```bash
# 1. Check backend is running
curl http://localhost:9090/actuator/health

# 2. Check User Service
curl http://localhost:8000/actuator/health

# 3. Check Restaurant Service
curl http://localhost:8082/actuator/health

# 4. Start frontend
cd frontend
npm run dev
```

---

## ✅ Success Checklist

- [ ] Backend services running
- [ ] Frontend running on 5173
- [ ] Can access signup page
- [ ] Can create admin account
- [ ] Can login with email
- [ ] Can see dashboard
- [ ] Can add restaurant
- [ ] Can add menu items
- [ ] Can delete items
- [ ] Can logout

---

## 🎉 You're Ready!

Everything is set up and ready to use. Start by creating your admin account at:

**http://localhost:5173/admin/signup**

---

**Quick Reference Version**: 2.0  
**Last Updated**: February 24, 2026
