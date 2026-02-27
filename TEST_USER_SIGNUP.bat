@echo off
echo ========================================
echo Testing User Signup Endpoint
echo ========================================
echo.

echo Testing User Service Health...
curl -X GET http://localhost:8000/actuator/health 2>nul
echo.
echo.

echo Testing API Gateway Health...
curl -X GET http://localhost:9090/actuator/health 2>nul
echo.
echo.

echo Testing User Signup via API Gateway...
curl -X POST http://localhost:9090/api/auth/signup ^
  -H "Content-Type: application/json" ^
  -d "{\"fullName\":\"Test User\",\"email\":\"test@test.com\",\"phone\":\"1234567890\",\"password\":\"test123\",\"confirmPassword\":\"test123\"}"
echo.
echo.

echo Testing User Signup Directly (User Service)...
curl -X POST http://localhost:8000/api/auth/signup ^
  -H "Content-Type: application/json" ^
  -d "{\"fullName\":\"Test User 2\",\"email\":\"test2@test.com\",\"phone\":\"9876543210\",\"password\":\"test123\",\"confirmPassword\":\"test123\"}"
echo.
echo.

pause
