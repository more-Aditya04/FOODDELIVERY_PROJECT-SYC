# Restaurant Owner System - Implementation Guide

## Overview
Converting admin system to restaurant owner system where:
- Each restaurant has an owner
- Owner can only manage their own restaurant
- Owner confirms orders for their restaurant
- Owner sees only their restaurant's orders and revenue

## Key Changes Required

### 1. Database Schema Changes
- Add `ownerId` to Restaurant entity
- Link owner to specific restaurant during signup

### 2. Authentication Changes
- Owner signup creates both user and restaurant
- Owner login returns restaurant info
- JWT token includes restaurantId

### 3. API Changes
- Filter orders by restaurantId
- Filter menus by restaurantId
- Restrict access to owner's restaurant only

### 4. Frontend Changes
- Rename admin → owner throughout
- Update context to include restaurantId
- Filter all data by restaurantId
- Update UI to show "My Restaurant" instead of all restaurants

## Implementation Steps

### Phase 1: Backend Changes
1. Update Restaurant entity with ownerId
2. Create owner signup endpoint
3. Add restaurantId to JWT token
4. Add access control filters

### Phase 2: Frontend Changes
1. Rename AdminAuthContext → OwnerAuthContext
2. Update API service
3. Update dashboard to show single restaurant
4. Update order filtering

### Phase 3: Testing
1. Test owner signup
2. Test owner login
3. Test data isolation
4. Test order confirmation workflow

Let's implement this!
