# Admin Panel Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     ADMIN PANEL SYSTEM                       │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────┐
        │         Frontend (React + Vite)         │
        │         http://localhost:5173           │
        └─────────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────┐
        │         API Gateway (Spring)            │
        │         http://localhost:9090           │
        └─────────────────────────────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
    ┌───────────────────┐       ┌───────────────────┐
    │ Restaurant Service│       │   User Service    │
    │   Port: 8082      │       │   Port: 8000      │
    └───────────────────┘       └───────────────────┘
                │
                ▼
        ┌───────────────┐
        │  MySQL DB     │
        │  Port: 3306   │
        └───────────────┘
```

---

## Component Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      ADMIN FRONTEND                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                    App.jsx                           │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │         Admin Routes                       │     │   │
│  │  │  - /admin/login                            │     │   │
│  │  │  - /admin/signup                           │     │   │
│  │  │  - /admin/dashboard (protected)            │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Context Layer                           │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │      AdminAuthContext                      │     │   │
│  │  │  - admin state                             │     │   │
│  │  │  - signup()                                │     │   │
│  │  │  - login()                                 │     │   │
│  │  │  - logout()                                │     │   │
│  │  │  - isAuthenticated()                       │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Service Layer                           │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │         adminApi.js                        │     │   │
│  │  │  - adminAuthService                        │     │   │
│  │  │  - adminRestaurantService                  │     │   │
│  │  │  - adminMenuService                        │     │   │
│  │  │  - Axios interceptors                      │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Component Layer                         │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │  AdminLogin.jsx                            │     │   │
│  │  │  - Email/Phone input                       │     │   │
│  │  │  - Password input                          │     │   │
│  │  │  - Login button                            │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │  AdminSignup.jsx                           │     │   │
│  │  │  - Restaurant name                         │     │   │
│  │  │  - Email, Phone, Address                   │     │   │
│  │  │  - Password fields                         │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │  AdminDashboard.jsx                        │     │   │
│  │  │  ┌──────────────────────────────────┐     │     │   │
│  │  │  │  Restaurant Management           │     │     │   │
│  │  │  │  - Restaurant grid               │     │     │   │
│  │  │  │  - Add restaurant modal          │     │     │   │
│  │  │  │  - Delete restaurant             │     │     │   │
│  │  │  └──────────────────────────────────┘     │     │   │
│  │  │  ┌──────────────────────────────────┐     │     │   │
│  │  │  │  Menu Management                 │     │     │   │
│  │  │  │  - Menu modal                    │     │     │   │
│  │  │  │  - Add menu item form            │     │     │   │
│  │  │  │  - Menu items list               │     │     │   │
│  │  │  │  - Delete menu item              │     │     │   │
│  │  │  └──────────────────────────────────┘     │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  │  ┌────────────────────────────────────────────┐     │   │
│  │  │  AdminProtectedRoute.jsx                   │     │   │
│  │  │  - Check authentication                    │     │   │
│  │  │  - Redirect if not authenticated           │     │   │
│  │  └────────────────────────────────────────────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Admin Signup Flow

```
┌──────────────┐
│   User       │
│  (Browser)   │
└──────┬───────┘
       │ 1. Fill signup form
       ▼
┌──────────────────┐
│  AdminSignup.jsx │
└──────┬───────────┘
       │ 2. Call signup()
       ▼
┌──────────────────────┐
│ AdminAuthContext     │
└──────┬───────────────┘
       │ 3. Call adminAuthService.signup()
       ▼
┌──────────────────────┐
│   adminApi.js        │
└──────┬───────────────┘
       │ 4. POST /api/restaurants/register
       ▼
┌──────────────────────┐
│   API Gateway        │
│   (Port 9090)        │
└──────┬───────────────┘
       │ 5. Route to Restaurant Service
       ▼
┌──────────────────────┐
│ Restaurant Service   │
│   (Port 8082)        │
└──────┬───────────────┘
       │ 6. Save to MySQL
       ▼
┌──────────────────────┐
│   MySQL Database     │
└──────┬───────────────┘
       │ 7. Return success + token
       ▼
┌──────────────────────┐
│ AdminAuthContext     │
│ - Store token        │
│ - Store admin data   │
│ - Update state       │
└──────┬───────────────┘
       │ 8. Redirect to dashboard
       ▼
┌──────────────────────┐
│ AdminDashboard.jsx   │
└──────────────────────┘
```

### 2. Add Restaurant Flow

```
┌──────────────┐
│   Admin      │
│  (Dashboard) │
└──────┬───────┘
       │ 1. Click "Add Restaurant"
       ▼
┌──────────────────────┐
│  Restaurant Modal    │
│  - Name input        │
│  - Address input     │
└──────┬───────────────┘
       │ 2. Submit form
       ▼
┌──────────────────────┐
│ AdminDashboard.jsx   │
│ handleAddRestaurant()│
└──────┬───────────────┘
       │ 3. Call adminRestaurantService.create()
       ▼
┌──────────────────────┐
│   adminApi.js        │
└──────┬───────────────┘
       │ 4. POST /api/restaurants
       │    + Authorization: Bearer {adminToken}
       ▼
┌──────────────────────┐
│   API Gateway        │
└──────┬───────────────┘
       │ 5. Route to Restaurant Service
       ▼
┌──────────────────────┐
│ Restaurant Service   │
└──────┬───────────────┘
       │ 6. Save to MySQL
       ▼
┌──────────────────────┐
│   MySQL Database     │
└──────┬───────────────┘
       │ 7. Return created restaurant
       ▼
┌──────────────────────┐
│ AdminDashboard.jsx   │
│ - Close modal        │
│ - Refresh list       │
│ - Show toast         │
└──────────────────────┘
```

### 3. Add Menu Item Flow

```
┌──────────────┐
│   Admin      │
└──────┬───────┘
       │ 1. Click "Menus" on restaurant
       ▼
┌──────────────────────┐
│   Menu Modal         │
│ - Fetch existing     │
│ - Show add form      │
└──────┬───────────────┘
       │ 2. Fill form (name, price, available)
       ▼
┌──────────────────────┐
│ AdminDashboard.jsx   │
│ handleAddMenu()      │
└──────┬───────────────┘
       │ 3. Call adminMenuService.addItem()
       ▼
┌──────────────────────┐
│   adminApi.js        │
└──────┬───────────────┘
       │ 4. POST /api/menus/{restaurantId}
       │    + Authorization: Bearer {adminToken}
       ▼
┌──────────────────────┐
│   API Gateway        │
└──────┬───────────────┘
       │ 5. Route to Restaurant Service
       ▼
┌──────────────────────┐
│ Restaurant Service   │
└──────┬───────────────┘
       │ 6. Save menu item to MySQL
       ▼
┌──────────────────────┐
│   MySQL Database     │
└──────┬───────────────┘
       │ 7. Return created menu item
       ▼
┌──────────────────────┐
│   Menu Modal         │
│ - Clear form         │
│ - Refresh menu list  │
│ - Show toast         │
└──────────────────────┘
```

---

## State Management

### AdminAuthContext State

```javascript
{
  admin: {
    id: number,
    name: string,
    email: string,
    phone: string,
    address: string
  } | null,
  
  loading: boolean,
  
  // Methods
  signup: (adminData) => Promise<{success: boolean, error?: string}>,
  login: (credentials) => Promise<{success: boolean, error?: string}>,
  logout: () => void,
  isAuthenticated: () => boolean
}
```

### AdminDashboard Local State

```javascript
{
  // UI State
  activeTab: 'restaurants',
  showRestaurantModal: boolean,
  showMenuModal: boolean,
  loading: boolean,
  
  // Data State
  restaurants: Restaurant[],
  menus: { [restaurantId: number]: MenuItem[] },
  selectedRestaurant: Restaurant | null,
  
  // Form State
  restaurantForm: {
    name: string,
    address: string
  },
  
  menuForm: {
    name: string,
    price: string,
    available: boolean
  }
}
```

---

## Security Architecture

### Token Management

```
┌─────────────────────────────────────────┐
│         localStorage                     │
├─────────────────────────────────────────┤
│  adminToken: "eyJhbGc..."               │
│  admin: { id, name, email, ... }        │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│      Axios Request Interceptor          │
│  - Read adminToken from localStorage    │
│  - Add to Authorization header          │
│  - Format: "Bearer {token}"             │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│         HTTP Request                     │
│  Headers: {                              │
│    Authorization: "Bearer {token}",     │
│    Content-Type: "application/json"     │
│  }                                       │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│         API Gateway                      │
│  - Validate token                        │
│  - Route to service                      │
└─────────────────────────────────────────┘
```

### Route Protection

```
┌─────────────────────────────────────────┐
│    User navigates to /admin/dashboard   │
└─────────────────┬───────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│      AdminProtectedRoute.jsx            │
│  - Check if admin exists                │
│  - Check if adminToken exists           │
└─────────────────┬───────────────────────┘
                  │
         ┌────────┴────────┐
         │                 │
    Authenticated      Not Authenticated
         │                 │
         ▼                 ▼
┌─────────────────┐  ┌─────────────────┐
│ Show Dashboard  │  │ Redirect to     │
│                 │  │ /admin/login    │
└─────────────────┘  └─────────────────┘
```

---

## API Endpoints Mapping

```
┌─────────────────────────────────────────────────────────┐
│                  Admin API Endpoints                     │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  Authentication                                           │
│  ├─ POST /api/restaurants/register                       │
│  │   Body: { name, email, phone, address, password }    │
│  │   Returns: { token, id, name, email, ... }           │
│  │                                                        │
│  └─ POST /api/auth/login                                 │
│      Body: { emailOrPhone, password }                    │
│      Returns: { token, id, name, email, ... }           │
│                                                           │
│  Restaurant Management                                    │
│  ├─ GET /api/restaurants                                 │
│  │   Returns: Restaurant[]                               │
│  │                                                        │
│  ├─ POST /api/restaurants                                │
│  │   Body: { name, address }                            │
│  │   Returns: Restaurant                                 │
│  │                                                        │
│  ├─ DELETE /api/restaurants/{id}                         │
│  │   Returns: Success message                            │
│  │                                                        │
│  └─ PUT /api/restaurants/{id}/disable                    │
│      Returns: Success message                            │
│                                                           │
│  Menu Management                                          │
│  ├─ GET /api/menus/{restaurantId}                        │
│  │   Returns: MenuItem[]                                 │
│  │                                                        │
│  ├─ POST /api/menus/{restaurantId}                       │
│  │   Body: { name, price, available }                   │
│  │   Returns: MenuItem                                   │
│  │                                                        │
│  ├─ DELETE /api/menus/item/{menuItemId}                  │
│  │   Returns: Success message                            │
│  │                                                        │
│  └─ PUT /api/menus/item/{menuItemId}/disable             │
│      Returns: Success message                            │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Stack

```
┌─────────────────────────────────────────┐
│           Frontend Stack                 │
├─────────────────────────────────────────┤
│  React 18                                │
│  React Router DOM 6                      │
│  Axios                                   │
│  React Hot Toast                         │
│  Lucide React (Icons)                    │
│  Tailwind CSS                            │
│  Vite                                    │
└─────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────┐
│           Backend Stack                  │
├─────────────────────────────────────────┤
│  Spring Boot 3.x                         │
│  Spring Cloud Gateway                    │
│  Spring Security + JWT                   │
│  Spring Data JPA                         │
│  MySQL 8.0                               │
│  Netflix Eureka                          │
└─────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Production Setup                      │
└─────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│   Frontend    │   │  API Gateway  │   │   Services    │
│   (Nginx)     │   │  (Port 9090)  │   │  (Multiple)   │
│  Port 80/443  │   │               │   │               │
└───────────────┘   └───────────────┘   └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
                    ┌───────────────┐
                    │  MySQL + Kafka│
                    │   (Backend)   │
                    └───────────────┘
```

---

**Last Updated**: February 24, 2026  
**Version**: 1.0.0
