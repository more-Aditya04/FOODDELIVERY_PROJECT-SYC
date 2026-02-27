# Admin Signup & Login - Field Reference

## ✅ Updated Admin Authentication

The admin panel now uses simplified authentication with admin-specific fields.

---

## 📝 Admin Signup Fields

### Required Fields:

1. **Full Name** 👤
   - Field: `fullName`
   - Type: Text
   - Example: "John Smith"
   - Description: Admin's full name

2. **Email** 📧
   - Field: `email`
   - Type: Email
   - Example: "admin@example.com"
   - Description: Admin's email address (used for login)

3. **Phone Number** 📱
   - Field: `phone`
   - Type: Tel
   - Example: "9876543210"
   - Description: Admin's contact number

4. **Password** 🔒
   - Field: `password`
   - Type: Password
   - Example: "admin123"
   - Minimum: 6 characters
   - Has show/hide toggle

5. **Confirm Password** 🔒
   - Field: `confirmPassword`
   - Type: Password
   - Must match password field
   - Has show/hide toggle

---

## 🔐 Admin Login Fields

### Required Fields:

1. **Email** 📧
   - Field: `email`
   - Type: Email
   - Example: "admin@example.com"
   - Description: The email you used during signup

2. **Password** 🔒
   - Field: `password`
   - Type: Password
   - Example: "admin123"
   - Has show/hide toggle

---

## 🚀 Quick Start Guide

### Step 1: Sign Up

1. Go to: **http://localhost:5173/admin/signup**

2. Fill in the form:
   ```
   Full Name: John Smith
   Email: admin@example.com
   Phone: 9876543210
   Password: admin123
   Confirm Password: admin123
   ```

3. Click **"Create Admin Account"**

4. You'll be automatically logged in and redirected to the dashboard

### Step 2: Login (Next Time)

1. Go to: **http://localhost:5173/admin/login**

2. Enter your credentials:
   ```
   Email: admin@example.com
   Password: admin123
   ```

3. Click **"Sign In"**

4. You'll be redirected to the dashboard

---

## 📋 Example Test Data

### Admin 1
```
Full Name: John Smith
Email: john@admin.com
Phone: 9876543210
Password: admin123
Confirm Password: admin123
```

### Admin 2
```
Full Name: Sarah Johnson
Email: sarah@admin.com
Phone: 9988776655
Password: admin456
Confirm Password: admin456
```

### Admin 3
```
Full Name: Mike Wilson
Email: mike@admin.com
Phone: 8877665544
Password: admin789
Confirm Password: admin789
```

---

## 🔄 API Endpoints Used

### Signup
```http
POST /api/auth/signup
Content-Type: application/json

{
  "fullName": "John Smith",
  "email": "admin@example.com",
  "phone": "9876543210",
  "password": "admin123",
  "confirmPassword": "admin123"
}

Response:
{
  "token": "eyJhbGc...",
  "id": 1,
  "fullName": "John Smith",
  "email": "admin@example.com",
  "phone": "9876543210"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "emailOrPhone": "admin@example.com",
  "password": "admin123"
}

Response:
{
  "token": "eyJhbGc...",
  "id": 1,
  "fullName": "John Smith",
  "email": "admin@example.com",
  "phone": "9876543210"
}
```

---

## ✨ Features

### Signup Page
- ✅ Clean purple-themed design
- ✅ Icon prefixes for each field
- ✅ Password show/hide toggles
- ✅ Form validation
- ✅ Password match validation
- ✅ Link to login page
- ✅ Link back to home

### Login Page
- ✅ Simple email + password login
- ✅ Password show/hide toggle
- ✅ Remember credentials
- ✅ Link to signup page
- ✅ Link back to home

---

## 🔒 Security

### Token Storage
- Admin token stored as `adminToken` in localStorage
- Admin data stored as `admin` in localStorage
- Separate from customer tokens (`token`)
- Separate from agent tokens (`agentToken`)

### Authentication Flow
```
Signup → User Service → JWT Token → Store in localStorage → Redirect to Dashboard
Login → User Service → Validate → JWT Token → Store in localStorage → Redirect to Dashboard
```

---

## 🎨 UI Design

### Color Scheme
- **Primary**: Purple (#9333EA)
- **Background**: Gradient purple to blue
- **Cards**: White with shadow
- **Buttons**: Purple gradient

### Icons Used
- 🛡️ ShieldCheck - Admin branding
- 👤 User - Full name field
- 📧 Mail - Email field
- 📱 Phone - Phone field
- 🔒 Lock - Password fields
- 👁️ Eye/EyeOff - Password visibility toggle

---

## ⚠️ Validation Rules

### Full Name
- Required field
- Minimum 2 characters
- Maximum 100 characters

### Email
- Required field
- Must be valid email format
- Example: user@domain.com

### Phone
- Required field
- Typically 10 digits
- Numbers only

### Password
- Required field
- Minimum 6 characters
- Can contain letters, numbers, special characters

### Confirm Password
- Required field
- Must exactly match password field

---

## 🐛 Troubleshooting

### Issue: Signup fails
**Solution**: 
- Check if User Service is running on port 8000
- Verify API Gateway is accessible on port 9090
- Check browser console for errors

### Issue: Login fails
**Solution**:
- Verify you're using the correct email
- Check password is correct
- Ensure you've signed up first
- Check if backend services are running

### Issue: "Passwords do not match"
**Solution**:
- Ensure password and confirm password are identical
- Check for extra spaces

### Issue: Redirected to login after signup
**Solution**:
- Check if token was saved in localStorage
- Verify API response includes token
- Check browser console for errors

---

## 📊 Data Flow

### Signup Flow
```
1. User fills signup form
2. Click "Create Admin Account"
3. Frontend validates passwords match
4. POST /api/auth/signup
5. Backend creates user in database
6. Backend returns JWT token + user data
7. Frontend stores token in localStorage
8. Frontend stores admin data in localStorage
9. Redirect to /admin/dashboard
10. Show success toast
```

### Login Flow
```
1. User fills login form
2. Click "Sign In"
3. POST /api/auth/login with { emailOrPhone, password }
4. Backend validates credentials
5. Backend returns JWT token + user data
6. Frontend stores token in localStorage
7. Frontend stores admin data in localStorage
8. Redirect to /admin/dashboard
9. Show success toast
```

---

## ✅ Changes Made

### Updated Files:

1. **AdminSignup.jsx**
   - Changed from restaurant fields to admin fields
   - Removed: `name`, `address`
   - Added: `fullName`
   - Updated labels and placeholders

2. **AdminLogin.jsx**
   - Changed from `emailOrPhone` to `email`
   - Simplified to email-only login
   - Updated labels and placeholders

3. **adminApi.js**
   - Changed signup endpoint from `/restaurants/register` to `/auth/signup`
   - Uses standard user authentication

4. **AdminAuthContext.jsx**
   - Updated login to convert email to emailOrPhone format
   - Maintains compatibility with backend

5. **AdminDashboard.jsx**
   - Updated to display `admin.fullName` instead of `admin.name`

---

## 🎯 Summary

**Signup Fields**: Full Name, Email, Phone, Password, Confirm Password  
**Login Fields**: Email, Password  
**Authentication**: Uses User Service endpoints  
**Token Storage**: Separate admin token in localStorage  
**Access**: http://localhost:5173/admin/login or /admin/signup  

---

**Last Updated**: February 24, 2026  
**Version**: 2.0.0 (Updated)
