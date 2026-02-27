# Login Error 500 - Troubleshooting Guide

## Error
```
POST http://localhost:5173/api/auth/login 500 (Internal Server Error)
```

## Common Causes and Solutions

### 1. Check Backend Logs

First, check the backend console/logs for the actual error message. Look for:
- Stack trace
- Exception message
- SQL errors

The logs will tell you exactly what's wrong.

### 2. Database Connection Issue

**Check if MySQL is running:**
```bash
# Windows
net start MySQL80

# Or check services
services.msc
# Look for MySQL service
```

**Test MySQL connection:**
```bash
mysql -u root -p
# Enter password: root
```

**Verify database exists:**
```sql
SHOW DATABASES;
USE fooddelivery;
SHOW TABLES;
SELECT * FROM users;
```

### 3. User Doesn't Exist

**Check if user exists in database:**
```sql
USE fooddelivery;
SELECT * FROM users WHERE email = 'your@email.com';
-- OR
SELECT * FROM users WHERE phone = '1234567890';
```

**If no user exists, create one:**

Option A: Use signup endpoint
```bash
POST http://localhost:8080/api/auth/signup
{
  "fullName": "Test User",
  "email": "test@example.com",
  "phone": "1234567890",
  "password": "password123",
  "confirmPassword": "password123"
}
```

Option B: Insert directly into database (for testing)
```sql
USE fooddelivery;
INSERT INTO users (full_name, email, phone, password) 
VALUES ('Test User', 'test@example.com', '1234567890', 
        '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy');
-- This password is 'password' encoded with BCrypt
```

### 4. Password Encoding Issue

The backend uses BCrypt to encode passwords. If you manually inserted a user, make sure the password is BCrypt encoded.

**Generate BCrypt password:**
```java
// In a Java test or main method
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String rawPassword = "password123";
        String encodedPassword = encoder.encode(rawPassword);
        System.out.println("Encoded: " + encodedPassword);
    }
}
```

**Common BCrypt passwords for testing:**
- `password` → `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy`
- `password123` → `$2a$10$slYQmyNdGzTn7ZLBXBChFOC9f6kFjAqPhccnP6DxlWXx2lPk1C3G6`

### 5. Check Backend Service is Running

**Verify user-service is running:**
```bash
# Check if port 8080 is in use
netstat -ano | findstr :8080

# Test health endpoint
curl http://localhost:8080/api/auth/health
# Should return: "Auth Service is running!"
```

### 6. Check Frontend Proxy Configuration

**Verify vite.config.js has proxy:**
```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  }
})
```

### 7. CORS Issue

If backend is blocking the request, check CORS configuration:

**In AuthController.java:**
```java
@CrossOrigin(origins = "*")  // Should be present
```

### 8. Check Request Format

**Frontend should send:**
```javascript
{
  "emailOrPhone": "test@example.com",  // or phone number
  "password": "password123"
}
```

**NOT:**
```javascript
{
  "email": "test@example.com",  // Wrong field name!
  "password": "password123"
}
```

## Step-by-Step Debugging

### Step 1: Check Backend Logs
Look at the console where you started the backend service. Find the error message.

### Step 2: Test Database Connection
```bash
mysql -u root -proot
USE fooddelivery;
SELECT * FROM users;
```

### Step 3: Create Test User
```sql
INSERT INTO users (full_name, email, phone, password, created_at, updated_at) 
VALUES (
  'Test User', 
  'test@test.com', 
  '1234567890', 
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  NOW(),
  NOW()
);
```

### Step 4: Test Login
```bash
# Using curl
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrPhone":"test@test.com","password":"password"}'

# Or using Postman
POST http://localhost:8080/api/auth/login
Body (JSON):
{
  "emailOrPhone": "test@test.com",
  "password": "password"
}
```

### Step 5: Check Response
- **200 OK** → Login successful, frontend issue
- **401 Unauthorized** → Wrong password
- **404 Not Found** → User doesn't exist
- **500 Internal Server Error** → Backend issue (check logs)

## Common Backend Error Messages

### "Invalid credentials"
- User doesn't exist OR password is wrong
- Check database for user
- Verify password is correct

### "NullPointerException"
- Database connection failed
- UserRepository is null
- Check MySQL is running

### "SQLSyntaxErrorException"
- Database schema issue
- Run database setup scripts
- Check table exists

### "DataAccessException"
- Database connection issue
- Check application.properties
- Verify MySQL credentials

## Quick Fix Commands

### Restart MySQL
```bash
net stop MySQL80
net start MySQL80
```

### Recreate Database
```sql
DROP DATABASE IF EXISTS fooddelivery;
CREATE DATABASE fooddelivery;
USE fooddelivery;

-- Run your schema creation scripts
```

### Test Backend Directly
```bash
# Health check
curl http://localhost:8080/api/auth/health

# Signup
curl -X POST http://localhost:8080/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "fullName":"Test User",
    "email":"test@test.com",
    "phone":"1234567890",
    "password":"password123",
    "confirmPassword":"password123"
  }'

# Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"emailOrPhone":"test@test.com","password":"password123"}'
```

## Still Not Working?

1. **Share the backend error logs** - The exact error message from the backend console
2. **Check database** - Run `SELECT * FROM users;` and share the result
3. **Verify services** - Make sure all required services are running:
   - MySQL (port 3306)
   - User Service (port 8080)
   - Frontend (port 5173)

## Most Likely Solution

Based on the error, the most common cause is:

1. **User doesn't exist in database** - Create a user first using signup
2. **MySQL not running** - Start MySQL service
3. **Wrong password** - The password in database doesn't match what you're entering

Try creating a new user via signup first, then login with those credentials.
