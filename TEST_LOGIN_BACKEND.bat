@echo off
echo ========================================
echo Testing Backend Login Endpoint
echo ========================================
echo.

echo 1. Testing Health Endpoint...
curl -X GET http://localhost:8080/api/auth/health
echo.
echo.

echo 2. Testing Signup (Creating test user)...
curl -X POST http://localhost:8080/api/auth/signup ^
  -H "Content-Type: application/json" ^
  -d "{\"fullName\":\"Test User\",\"email\":\"test@test.com\",\"phone\":\"1234567890\",\"password\":\"password123\",\"confirmPassword\":\"password123\"}"
echo.
echo.

echo 3. Testing Login...
curl -X POST http://localhost:8080/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"emailOrPhone\":\"test@test.com\",\"password\":\"password123\"}"
echo.
echo.

echo ========================================
echo Test Complete
echo ========================================
echo.
echo If you see errors above:
echo - Check if backend is running on port 8080
echo - Check if MySQL is running
echo - Check backend console for error messages
echo.
pause
