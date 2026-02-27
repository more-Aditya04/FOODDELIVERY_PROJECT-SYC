# Login 500 Error - Quick Solution

## The Error
```
POST http://localhost:5173/api/auth/login 500 (Internal Server Error)
```

## Most Likely Causes (in order)

### 1. User Doesn't Exist in Database (90% of cases)
You're trying to login with credentials that don't exist.

**Solution:** Create a user first using signup

### 2. MySQL Not Running (5% of cases)
The database service is stopped.

**Solution:** Start MySQL service

### 3. Backend Not Running (3% of cases)
The user-service backend isn't started.

**Solution:** Start the backend service

### 4. Database Connection Issue (2% of cases)
Wrong password or database doesn't exist.

**Solution:** Check MySQL credentials

## Quick Fix Steps

### Step 1: Check What's Running

```bash
# Check if MySQL is running
net start | findstr MySQL

# Check if backend is running (port 8080)
netstat -ano | findstr :8080
```

### Step 2: Start MySQL (if not running)

```bash
net start MySQL80
```

### Step 3: Test Backend

Run the test script:
```bash
TEST_LOGIN_BACKEND.bat
```

This will:
1. Check if backend is running
2. Create a test user
3. Try to login

### Step 4: Check Backend Logs

Look at the console where you started the backend. You should see the actual error message there.

## Common Error Messages in Backend Logs

### "Invalid credentials"
- User doesn't exist OR wrong password
- **Fix:** Use signup to create user first

### "Table 'fooddelivery.users' doesn't exist"
- Database not set up
- **Fix:** Run `SETUP_DATABASES.bat`

### "Access denied for user 'root'@'localhost'"
- Wrong MySQL password
- **Fix:** Update `application.properties` with correct password

### "Communications link failure"
- MySQL not running
- **Fix:** Start MySQL service

## Create Test User Manually

### Option 1: Via Frontend
1. Go to http://localhost:5173/signup
2. Fill in the form:
   - Full Name: Test User
   - Email: test@test.com
   - Phone: 1234567890
   - Password: password123
   - Confirm Password: password123
3. Click "Sign Up"
4. Now try to login with these credentials

### Option 2: Via Database
```sql
USE fooddelivery;

INSERT INTO users (full_name, email, phone, password, created_at, updated_at) 
VALUES (
  'Test User', 
  'test@test.com', 
  '1234567890', 
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  NOW(),
  NOW()
);

-- Now you can login with:
-- Email: test@test.com
-- Password: password
```

### Option 3: Via curl
```bash
curl -X POST http://localhost:8080/api/auth/signup ^
  -H "Content-Type: application/json" ^
  -d "{\"fullName\":\"Test User\",\"email\":\"test@test.com\",\"phone\":\"1234567890\",\"password\":\"password123\",\"confirmPassword\":\"password123\"}"
```

## Verify User Exists

```sql
USE fooddelivery;
SELECT id, full_name, email, phone FROM users;
```

You should see your user in the list.

## Test Login Directly

```bash
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"emailOrPhone\":\"test@test.com\",\"password\":\"password123\"}"
```

Expected response:
```json
{
  "token": "eyJhbGc...",
  "id": 1,
  "fullName": "Test User",
  "email": "test@test.com",
  "phone": "1234567890"
}
```

## Still Getting 500 Error?

1. **Check backend console** - The exact error is there
2. **Share the error message** - Copy the stack trace from backend logs
3. **Check MySQL logs** - Look for connection errors
4. **Verify database exists** - Run `SHOW DATABASES;` in MySQL

## Next Steps

1. Run `TEST_LOGIN_BACKEND.bat` to diagnose
2. Check backend console for error messages
3. If user doesn't exist, use signup first
4. If MySQL not running, start it
5. Share backend error logs if still stuck

## Files to Check

- `LOGIN_ERROR_500_FIX.md` - Detailed troubleshooting guide
- `TEST_LOGIN_BACKEND.bat` - Automated test script
- Backend console - Actual error messages
- MySQL logs - Database errors
