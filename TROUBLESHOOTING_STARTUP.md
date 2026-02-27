# Troubleshooting Service Startup Issues

## Common Error: "Unable to determine Dialect without JDBC metadata"

This error means the service cannot connect to MySQL database.

---

## ✅ Solution Steps

### Step 1: Verify MySQL is Running

```powershell
# Check if MySQL is running
Get-Process -Name mysqld

# Or check port
netstat -ano | findstr :3306
```

**If MySQL is NOT running:**
- Start MySQL service
- Or start XAMPP/WAMP if you're using that
- Or start MySQL via Docker: `docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=12345678 mysql:8.0`

### Step 2: Test MySQL Connection

```powershell
# Try to connect to MySQL
mysql -u root -p12345678

# If connected, check databases
SHOW DATABASES;

# Exit
exit;
```

**If connection fails:**
- Check password is correct (default: `12345678`)
- Check MySQL is listening on port 3306
- Check firewall is not blocking port 3306

### Step 3: Create Databases Manually

```sql
-- Connect to MySQL
mysql -u root -p12345678

-- Create databases
CREATE DATABASE IF NOT EXISTS fooddelivery;
CREATE DATABASE IF NOT EXISTS food_db;
CREATE DATABASE IF NOT EXISTS order_db;
CREATE DATABASE IF NOT EXISTS payment_db;
CREATE DATABASE IF NOT EXISTS delivery_db;

-- Verify
SHOW DATABASES;

-- Exit
exit;
```

### Step 4: Check Application Configuration

Verify each service has correct database configuration:

**Restaurant Service** (`restaurant-service/src/main/resources/application.yaml`):
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/food_db?createDatabaseIfNotExist=true
    username: root
    password: 12345678
```

**User Service** (`user-service-backend/src/main/resources/application.properties`):
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/fooddelivery?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=12345678
```

### Step 5: Start Services in Correct Order

Use the provided script:
```bash
START_SERVICES_STEP_BY_STEP.bat
```

Or manually:
1. Eureka Server (8761) - Wait 30 seconds
2. API Gateway (9090) - Wait 20 seconds
3. User Service (8000) - Wait 15 seconds
4. Restaurant Service (8082) - Wait 15 seconds
5. Order Service (8084) - Wait 15 seconds
6. Payment Service (8085) - Wait 15 seconds
7. Delivery Service (8083) - Wait 15 seconds
8. Notification Service (8086)

---

## 🔍 Specific Service Errors

### Restaurant Service Won't Start

**Error**: "Unable to determine Dialect"

**Solutions**:
1. Check MySQL is running
2. Check database `food_db` exists
3. Check password is `12345678`
4. Try connecting manually: `mysql -u root -p12345678 food_db`

**Test Connection**:
```bash
cd restaurant-service
mvn spring-boot:run
```

Watch for errors in the output.

### User Service Won't Start

**Error**: Database connection failed

**Solutions**:
1. Check database `fooddelivery` exists
2. Verify application.properties has correct credentials
3. Check MySQL is accessible

### Order Service Won't Start

**Error**: Cannot connect to database

**Solutions**:
1. Check database `order_db` exists
2. Verify configuration
3. Check Kafka is running (optional but recommended)

---

## 🚀 Quick Fix Script

Create databases and start services:

```bash
# 1. Create databases
mysql -u root -p12345678 -e "CREATE DATABASE IF NOT EXISTS fooddelivery;"
mysql -u root -p12345678 -e "CREATE DATABASE IF NOT EXISTS food_db;"
mysql -u root -p12345678 -e "CREATE DATABASE IF NOT EXISTS order_db;"
mysql -u root -p12345678 -e "CREATE DATABASE IF NOT EXISTS payment_db;"
mysql -u root -p12345678 -e "CREATE DATABASE IF NOT EXISTS delivery_db;"

# 2. Start services
START_SERVICES_STEP_BY_STEP.bat
```

---

## 📊 Service Health Checks

After starting, verify each service:

```bash
# Eureka
curl http://localhost:8761

# API Gateway
curl http://localhost:9090/actuator/health

# User Service
curl http://localhost:8000/actuator/health

# Restaurant Service
curl http://localhost:8082/actuator/health

# Order Service
curl http://localhost:8084/actuator/health

# Payment Service
curl http://localhost:8085/actuator/health

# Delivery Service
curl http://localhost:8083/delivery-service/actuator/health

# Notification Service
curl http://localhost:8086/actuator/health
```

---

## 🐛 Common Issues

### Issue 1: Port Already in Use

**Error**: "Port 8082 is already in use"

**Solution**:
```powershell
# Find process using port
netstat -ano | findstr :8082

# Kill process (replace PID)
taskkill /PID <process_id> /F
```

### Issue 2: Java Version Mismatch

**Error**: "release version 21 not supported"

**Solution**: Already fixed! All services now use Java 20.

### Issue 3: Maven Build Fails

**Error**: "BUILD FAILURE"

**Solution**:
```bash
# Clean and rebuild
mvn clean install

# Skip tests if needed
mvn clean install -DskipTests
```

### Issue 4: Eureka Not Showing Services

**Cause**: Services not registering

**Solution**:
1. Wait 30-60 seconds after starting
2. Check service logs for errors
3. Verify Eureka URL in application.yaml:
   ```yaml
   eureka:
     client:
       service-url:
         defaultZone: http://localhost:8761/eureka/
   ```

### Issue 5: Kafka Connection Errors

**Error**: "Connection to node -1 could not be established"

**Solution**:
- Kafka is optional for basic functionality
- Services will work without Kafka (notifications won't work)
- To fix: Start Kafka on port 9098

---

## 🔄 Complete Reset

If nothing works, try a complete reset:

```bash
# 1. Stop all services (close all terminal windows)

# 2. Stop MySQL
net stop MySQL80

# 3. Start MySQL
net start MySQL80

# 4. Drop and recreate databases
mysql -u root -p12345678 -e "DROP DATABASE IF EXISTS fooddelivery;"
mysql -u root -p12345678 -e "DROP DATABASE IF EXISTS food_db;"
mysql -u root -p12345678 -e "DROP DATABASE IF EXISTS order_db;"
mysql -u root -p12345678 -e "DROP DATABASE IF NOT EXISTS payment_db;"
mysql -u root -p12345678 -e "DROP DATABASE IF EXISTS delivery_db;"

mysql -u root -p12345678 -e "CREATE DATABASE fooddelivery;"
mysql -u root -p12345678 -e "CREATE DATABASE food_db;"
mysql -u root -p12345678 -e "CREATE DATABASE order_db;"
mysql -u root -p12345678 -e "CREATE DATABASE payment_db;"
mysql -u root -p12345678 -e "CREATE DATABASE delivery_db;"

# 5. Clean Maven projects
cd user-service-backend && mvn clean
cd ../restaurant-service && mvn clean
cd ../Food-deli-order_service && mvn clean
cd ../payments-service/payment/demo && mvn clean
cd ../../../delivery-service && mvn clean
cd ../notification-service/notification && mvn clean
cd ../..

# 6. Start services
START_SERVICES_STEP_BY_STEP.bat
```

---

## ✅ Success Checklist

- [ ] MySQL running on port 3306
- [ ] All databases created
- [ ] Can connect to MySQL with root/12345678
- [ ] Java 20 installed
- [ ] Maven installed
- [ ] Eureka Server started (8761)
- [ ] API Gateway started (9090)
- [ ] All 6 microservices started
- [ ] All services registered in Eureka
- [ ] Health checks return "UP"

---

## 📞 Still Having Issues?

1. Check service logs in terminal windows
2. Look for specific error messages
3. Verify all prerequisites are met
4. Try starting services one by one
5. Check if ports are available

---

**Last Updated**: February 24, 2026  
**Status**: Troubleshooting Guide
