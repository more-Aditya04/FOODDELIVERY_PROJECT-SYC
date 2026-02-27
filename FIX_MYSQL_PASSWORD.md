# Fix MySQL Password Issue

## Problem

Services are failing to start with error:
```
Unable to determine Dialect without JDBC metadata
ERROR 1045 (28000): Access denied for user 'root'@'localhost'
```

This means the MySQL password in the configuration doesn't match your actual MySQL root password.

---

## Solution Options

### Option 1: Find Your Current MySQL Password (Recommended)

Try these common passwords:
- `root`
- `12345678`
- `` (empty/no password)
- `password`
- `admin`

Test each one:
```bash
mysql -u root -p
# Enter password when prompted
```

Once you find the correct password, update all configuration files (see below).

---

### Option 2: Reset MySQL Root Password

#### For Windows (XAMPP/WAMP):
1. Stop MySQL service
2. Open phpMyAdmin
3. Go to User Accounts → root → Change Password
4. Set password to: `12345678`
5. Restart MySQL

#### For Standalone MySQL:
```bash
# Stop MySQL
net stop MySQL80

# Start MySQL in safe mode
mysqld --skip-grant-tables

# In another terminal
mysql -u root
USE mysql;
UPDATE user SET authentication_string=PASSWORD('12345678') WHERE User='root';
FLUSH PRIVILEGES;
exit;

# Restart MySQL normally
net start MySQL80
```

---

### Option 3: Update Configuration Files to Match Your Password

If your MySQL password is different, update these files:

#### 1. User Service
**File**: `user-service-backend/src/main/resources/application.properties`
```properties
spring.datasource.password=YOUR_PASSWORD_HERE
```

#### 2. Restaurant Service
**File**: `restaurant-service/src/main/resources/application.yaml`
```yaml
spring:
  datasource:
    password: YOUR_PASSWORD_HERE
```

#### 3. Order Service
**File**: `Food-deli-order_service/src/main/resources/application.yml`
```yaml
spring:
  datasource:
    password: YOUR_PASSWORD_HERE
```

#### 4. Payment Service
**File**: `payments-service/payment/demo/src/main/resources/application.yaml`
```yaml
spring:
  datasource:
    password: YOUR_PASSWORD_HERE
```

#### 5. Delivery Service
**File**: `delivery-service/src/main/resources/application.yaml`
```yaml
spring:
  datasource:
    password: YOUR_PASSWORD_HERE
```

#### 6. Notification Service
**File**: `notification-service/notification/src/main/resources/application.yaml`
```yaml
spring:
  datasource:
    password: YOUR_PASSWORD_HERE
```

---

## Quick Test

After setting the password, test the connection:

```bash
# Test connection
mysql -u root -pYOUR_PASSWORD -e "SELECT 1;"

# If successful, create databases
mysql -u root -pYOUR_PASSWORD -e "CREATE DATABASE IF NOT EXISTS fooddelivery;"
mysql -u root -pYOUR_PASSWORD -e "CREATE DATABASE IF NOT EXISTS food_db;"
mysql -u root -pYOUR_PASSWORD -e "CREATE DATABASE IF NOT EXISTS order_db;"
mysql -u root -pYOUR_PASSWORD -e "CREATE DATABASE IF NOT EXISTS payment_db;"
mysql -u root -pYOUR_PASSWORD -e "CREATE DATABASE IF NOT EXISTS delivery_db;"

# Verify
mysql -u root -pYOUR_PASSWORD -e "SHOW DATABASES;"
```

---

## Current Configuration

All services are currently configured with password: `12345678`

If your MySQL password is different, either:
1. Change MySQL password to `12345678`, OR
2. Update all 6 configuration files above

---

## After Fixing Password

1. Create databases (if not exist)
2. Start services:
   ```bash
   START_SERVICES_STEP_BY_STEP.bat
   ```

---

## Verification

Once services start, check:
```bash
# Check if service can connect to database
curl http://localhost:8082/actuator/health
```

Should return:
```json
{
  "status": "UP"
}
```

---

**Status**: Configuration Updated  
**Password Set To**: 12345678  
**Action Required**: Ensure MySQL root password matches
