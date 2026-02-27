@echo off
echo ========================================
echo Food Delivery System - Step by Step Startup
echo ========================================
echo.

echo Checking Prerequisites...
echo.

REM Check Java
echo [1/4] Checking Java...
java -version 2>&1 | findstr "version"
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java not found!
    pause
    exit /b 1
)
echo Java: OK
echo.

REM Check MySQL
echo [2/4] Checking MySQL...
netstat -ano | findstr ":3306" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: MySQL not running on port 3306!
    echo Please start MySQL first.
    pause
    exit /b 1
)
echo MySQL: OK
echo.

REM Check Kafka
echo [3/4] Checking Kafka...
netstat -ano | findstr ":9098" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Kafka not running on port 9098!
    echo Some features may not work.
    echo.
)
echo Kafka: OK (or will start later)
echo.

REM Check Maven
echo [4/4] Checking Maven...
mvn -version 2>&1 | findstr "Maven"
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven not found!
    pause
    exit /b 1
)
echo Maven: OK
echo.

echo ========================================
echo All prerequisites OK!
echo ========================================
echo.

echo Starting services in order...
echo.

REM Start Eureka Server
echo [1/8] Starting Eureka Server (Port 8761)...
start "Eureka Server" cmd /k "cd payments-service\eureka && mvn spring-boot:run"
echo Waiting 30 seconds for Eureka to start...
timeout /t 30 /nobreak
echo.

REM Start API Gateway
echo [2/8] Starting API Gateway (Port 9090)...
start "API Gateway" cmd /k "cd payments-service\gateway && mvn spring-boot:run"
echo Waiting 20 seconds for Gateway to start...
timeout /t 20 /nobreak
echo.

REM Start User Service
echo [3/8] Starting User Service (Port 8000)...
start "User Service" cmd /k "cd user-service-backend && mvn spring-boot:run"
echo Waiting 15 seconds...
timeout /t 15 /nobreak
echo.

REM Start Restaurant Service
echo [4/8] Starting Restaurant Service (Port 8082)...
start "Restaurant Service" cmd /k "cd restaurant-service && mvn spring-boot:run"
echo Waiting 15 seconds...
timeout /t 15 /nobreak
echo.

REM Start Order Service
echo [5/8] Starting Order Service (Port 8084)...
start "Order Service" cmd /k "cd Food-deli-order_service && mvn spring-boot:run"
echo Waiting 15 seconds...
timeout /t 15 /nobreak
echo.

REM Start Payment Service
echo [6/8] Starting Payment Service (Port 8085)...
start "Payment Service" cmd /k "cd payments-service\payment\demo && mvn spring-boot:run"
echo Waiting 15 seconds...
timeout /t 15 /nobreak
echo.

REM Start Delivery Service
echo [7/8] Starting Delivery Service (Port 8083)...
start "Delivery Service" cmd /k "cd delivery-service && mvn spring-boot:run"
echo Waiting 15 seconds...
timeout /t 15 /nobreak
echo.

REM Start Notification Service
echo [8/8] Starting Notification Service (Port 8086)...
start "Notification Service" cmd /k "cd notification-service\notification && mvn spring-boot:run"
echo.

echo ========================================
echo All services started!
echo ========================================
echo.
echo Please wait 2-3 minutes for all services to fully initialize.
echo.
echo Check Eureka Dashboard: http://localhost:8761
echo Check API Gateway: http://localhost:9090/actuator/health
echo.
echo Press any key to open Eureka Dashboard...
pause >nul
start http://localhost:8761
echo.
echo Done!
pause
