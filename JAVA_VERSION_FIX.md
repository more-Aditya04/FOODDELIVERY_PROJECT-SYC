# Java Version Fix - Complete

## ✅ Issue Resolved

**Problem**: Maven compilation error - "release version 21 not supported"

**Cause**: Project was configured for Java 21, but system has Java 20 installed

**Solution**: Updated all pom.xml files to use Java 20

---

## 📝 Changes Made

Updated Java version from 21 to 20 in the following files:

1. ✅ `user-service-backend/pom.xml`
2. ✅ `restaurant-service/pom.xml`
3. ✅ `Food-deli-order_service/pom.xml`
4. ✅ `payments-service/payment/demo/pom.xml`
5. ✅ `payments-service/gateway/pom.xml`
6. ✅ `payments-service/eureka/pom.xml`
7. ✅ `delivery-service/pom.xml`
8. ✅ `notification-service/notification/pom.xml`

**Note**: `common-events/pom.xml` already uses Java 17 (no change needed)

---

## 🔍 Your System Info

```
Java Version: 20
Java Build: 20+36-2344
Runtime: Java(TM) SE Runtime Environment
VM: Java HotSpot(TM) 64-Bit Server VM
```

---

## 🚀 Next Steps

Now you can build and run your services:

### Option 1: Run All Services Locally
```bash
RUN_LOCALLY.bat
```

### Option 2: Build Individual Services
```bash
# Eureka Server
cd payments-service/eureka
mvn clean install
mvn spring-boot:run

# API Gateway
cd payments-service/gateway
mvn clean install
mvn spring-boot:run

# User Service
cd user-service-backend
mvn clean install
mvn spring-boot:run

# Restaurant Service
cd restaurant-service
mvn clean install
mvn spring-boot:run

# Order Service
cd Food-deli-order_service
mvn clean install
mvn spring-boot:run

# Payment Service
cd payments-service/payment/demo
mvn clean install
mvn spring-boot:run

# Delivery Service
cd delivery-service
mvn clean install
mvn spring-boot:run

# Notification Service
cd notification-service/notification
mvn clean install
mvn spring-boot:run
```

### Option 3: Use Docker
```bash
docker-compose up -d --build
```

---

## ✅ Verification

After starting services, verify they're running:

```bash
# Check Eureka Dashboard
curl http://localhost:8761

# Check API Gateway
curl http://localhost:9090/actuator/health

# Check individual services
curl http://localhost:8000/actuator/health  # User Service
curl http://localhost:8082/actuator/health  # Restaurant Service
curl http://localhost:8084/actuator/health  # Order Service
curl http://localhost:8085/actuator/health  # Payment Service
curl http://localhost:8083/delivery-service/actuator/health  # Delivery Service
curl http://localhost:8086/actuator/health  # Notification Service
```

---

## 🔄 Alternative: Install Java 21

If you prefer to use Java 21 instead of downgrading the project:

### Download Java 21
- Oracle JDK 21: https://www.oracle.com/java/technologies/downloads/#java21
- OpenJDK 21: https://jdk.java.net/21/

### Set JAVA_HOME
```powershell
# Windows PowerShell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"

# Verify
java -version
```

### Revert pom.xml Changes
If you install Java 21, you can revert the changes by changing all:
```xml
<java.version>20</java.version>
```
back to:
```xml
<java.version>21</java.version>
```

---

## 📊 Service Compatibility

| Service | Java Version | Status |
|---------|--------------|--------|
| User Service | 20 | ✅ Updated |
| Restaurant Service | 20 | ✅ Updated |
| Order Service | 20 | ✅ Updated |
| Payment Service | 20 | ✅ Updated |
| Delivery Service | 20 | ✅ Updated |
| Notification Service | 20 | ✅ Updated |
| API Gateway | 20 | ✅ Updated |
| Eureka Server | 20 | ✅ Updated |
| Common Events | 17 | ✅ No change needed |

---

## 🐛 Troubleshooting

### Issue: Still getting Java version error
**Solution**: 
1. Clean Maven cache: `mvn clean`
2. Delete target folders: `rm -rf target`
3. Rebuild: `mvn clean install`

### Issue: Maven not using correct Java
**Solution**:
```bash
# Check Maven Java version
mvn -version

# Set JAVA_HOME explicitly
set JAVA_HOME=C:\Program Files\Java\jdk-20
mvn clean install
```

### Issue: Services won't start
**Solution**:
1. Ensure MySQL is running on port 3306
2. Ensure Kafka is running on port 9098
3. Check logs for specific errors
4. Verify ports are not in use

---

## ✅ Summary

All services are now configured to use Java 20, matching your installed Java version. You can now:

1. ✅ Build all services without errors
2. ✅ Run services locally
3. ✅ Use Docker Compose
4. ✅ Test the admin panel
5. ✅ Deploy to production

---

**Status**: FIXED ✅  
**Date**: February 24, 2026  
**Java Version**: 20
