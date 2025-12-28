# GIU Food Truck Management System - API Testing Guide

## 📋 Overview
This guide provides comprehensive testing instructions for all 20 API endpoints implemented in the Food Truck Management System.

## 🚀 Prerequisites

### 1. Database Setup
Ensure PostgreSQL is running and the database is set up:
```sql
-- In pgAdmin4, create the FoodTruck schema and run scripts.sql
-- The schema should be created inside the postgres database
```

### 2. Environment Setup
- Ensure `.env` file has your PostgreSQL password:
```
PASSWORD=your_postgres_password
PORT=3001
```

### 3. Start the Server
```bash
npm run server
```
Server should start on `http://localhost:3001`

### 4. Install Thunder Client
- In VS Code, go to Extensions (Ctrl+Shift+X)
- Search for "Thunder Client"
- Install the extension

---

## 🧪 Testing Workflow

### Step 1: Create Test Users

#### Register Truck Owner
```http
POST http://localhost:3001/api/v1/user
Content-Type: application/json

{
  "name": "John's Food Truck",
  "email": "john@foodtruck.com",
  "password": "password123",
  "role": "truckOwner",
  "birthDate": "1990-01-01"
}
```
**Expected Response:** 200 OK with user data

#### Register Customer
```http
POST http://localhost:3001/api/v1/user
Content-Type: application/json

{
  "name": "Alice Customer",
  "email": "alice@customer.com",
  "password": "password123",
  "role": "customer",
  "birthDate": "1995-05-15"
}
```
**Expected Response:** 200 OK with user data

---

### Step 2: Login Users

#### Login as Truck Owner
```http
POST http://localhost:3001/api/v1/user/login
Content-Type: application/json

{
  "email": "john@foodtruck.com",
  "password": "password123"
}
```
**Expected Response:** 200 OK with "login successful" message
**Important:** Copy the `session_token` from the response cookies!

#### Login as Customer
```http
POST http://localhost:3001/api/v1/user/login
Content-Type: application/json

{
  "email": "alice@customer.com",
  "password": "password123"
}
```
**Expected Response:** 200 OK with "login successful" message
**Important:** Copy the `session_token` from the response cookies!

---

### Step 3: Create a Truck (Manual SQL)

Run this in pgAdmin4 Query Tool:
```sql
-- Replace ownerId with the userId of the truck owner (usually 1 if first user)
INSERT INTO "FoodTruck"."Trucks" ("truckName", "truckLogo", "ownerId", "truckStatus", "orderStatus")
VALUES ('John''s Tacos', 'https://example.com/logo.png', 1, 'available', 'available');
```

---

## 📝 API Endpoint Tests

### 🍔 Menu Item Management (Truck Owner Only)

#### 1. Create Menu Item
```http
POST http://localhost:3001/api/v1/menuItem/new
Content-Type: application/json
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN

{
  "name": "Beef Taco",
  "description": "Delicious beef taco with fresh ingredients",
  "price": 5.99,
  "category": "Tacos",
  "status": "available"
}
```
**Expected:** 201 Created with menu item data

#### 2. View All My Menu Items
```http
GET http://localhost:3001/api/v1/menuItem/view
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with array of menu items

#### 3. View Specific Menu Item
```http
GET http://localhost:3001/api/v1/menuItem/view/1
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with single menu item

#### 4. Edit Menu Item
```http
PUT http://localhost:3001/api/v1/menuItem/edit/1
Content-Type: application/json
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN

{
  "name": "Premium Beef Taco",
  "price": 6.99,
  "description": "Premium quality beef taco"
}
```
**Expected:** 200 OK with updated menu item

#### 5. Delete Menu Item
```http
DELETE http://localhost:3001/api/v1/menuItem/delete/1
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with deletion confirmation

---

### 🚚 Truck Management

#### 6. View All Available Trucks (Public - No Auth)
```http
GET http://localhost:3001/api/v1/trucks/view
```
**Expected:** 200 OK with array of available trucks

#### 7. View My Truck Info (Truck Owner)
```http
GET http://localhost:3001/api/v1/trucks/myTruck
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with truck details

#### 8. Update Truck Availability (Truck Owner)
```http
PUT http://localhost:3001/api/v1/trucks/updateOrderStatus
Content-Type: application/json
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN

{
  "orderStatus": "available"
}
```
**Valid statuses:** available, unavailable, busy
**Expected:** 200 OK with updated truck data

---

### 🔍 Browse Menu (Public - No Auth)

#### 9. View Truck's Menu
```http
GET http://localhost:3001/api/v1/menuItem/truck/1
```
**Expected:** 200 OK with truck info and menu items

#### 10. Search Menu by Category
```http
GET http://localhost:3001/api/v1/menuItem/truck/1/category/Tacos
```
**Expected:** 200 OK with filtered menu items

---

### 🛒 Cart Management (Customer Only)

#### 11. Add Item to Cart
```http
POST http://localhost:3001/api/v1/cart/new
Content-Type: application/json
Cookie: session_token=YOUR_CUSTOMER_TOKEN

{
  "itemId": 1,
  "quantity": 2
}
```
**Expected:** 201 Created with cart item

#### 12. View Cart
```http
GET http://localhost:3001/api/v1/cart/view
Cookie: session_token=YOUR_CUSTOMER_TOKEN
```
**Expected:** 200 OK with cart items and total price

#### 13. Update Cart Quantity
```http
PUT http://localhost:3001/api/v1/cart/edit/1
Content-Type: application/json
Cookie: session_token=YOUR_CUSTOMER_TOKEN

{
  "quantity": 3
}
```
**Expected:** 200 OK with updated cart item

#### 14. Remove Item from Cart
```http
DELETE http://localhost:3001/api/v1/cart/delete/1
Cookie: session_token=YOUR_CUSTOMER_TOKEN
```
**Expected:** 200 OK with deletion confirmation

---

### 📦 Order Management

#### 15. Place Order (Customer)
```http
POST http://localhost:3001/api/v1/order/new
Content-Type: application/json
Cookie: session_token=YOUR_CUSTOMER_TOKEN

{
  "scheduledPickupTime": "2025-12-20T14:00:00Z"
}
```
**Expected:** 201 Created with order details
**Note:** Cart must have items before placing order

#### 16. View My Orders (Customer)
```http
GET http://localhost:3001/api/v1/order/myOrders
Cookie: session_token=YOUR_CUSTOMER_TOKEN
```
**Expected:** 200 OK with array of customer's orders

#### 17. View Order Details (Customer)
```http
GET http://localhost:3001/api/v1/order/details/1
Cookie: session_token=YOUR_CUSTOMER_TOKEN
```
**Expected:** 200 OK with order and order items

#### 18. View Truck's Orders (Truck Owner)
```http
GET http://localhost:3001/api/v1/order/truckOrders
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with array of truck's orders

#### 19. View Order Details (Truck Owner)
```http
GET http://localhost:3001/api/v1/order/truckOwner/1
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN
```
**Expected:** 200 OK with order details including customer info

#### 20. Update Order Status (Truck Owner)
```http
PUT http://localhost:3001/api/v1/order/updateStatus/1
Content-Type: application/json
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN

{
  "orderStatus": "preparing"
}
```
**Valid statuses:** pending, preparing, ready, completed, cancelled
**Expected:** 200 OK with updated order

---

## 🔒 Security Testing

### Test Role-Based Access Control

#### Test 1: Customer tries to create menu item (Should FAIL)
```http
POST http://localhost:3001/api/v1/menuItem/new
Content-Type: application/json
Cookie: session_token=YOUR_CUSTOMER_TOKEN

{
  "name": "Test Item",
  "price": 5.99,
  "category": "Test"
}
```
**Expected:** 403 Forbidden with role error message

#### Test 2: Truck Owner tries to add to cart (Should FAIL)
```http
POST http://localhost:3001/api/v1/cart/new
Content-Type: application/json
Cookie: session_token=YOUR_TRUCK_OWNER_TOKEN

{
  "itemId": 1,
  "quantity": 1
}
```
**Expected:** 403 Forbidden with role error message

#### Test 3: Access protected route without token (Should FAIL)
```http
GET http://localhost:3001/api/v1/cart/view
```
**Expected:** 301 Redirect to login page

---

## 🧩 Complete Testing Scenario

### Scenario: Complete Order Flow

1. **Truck Owner creates menu items** (3-5 items)
2. **Customer browses trucks** (public endpoint)
3. **Customer views truck menu** (public endpoint)
4. **Customer adds items to cart** (2-3 items)
5. **Customer views cart** (verify total price)
6. **Customer updates cart quantity** (change one item)
7. **Customer places order** (cart clears automatically)
8. **Customer views their orders** (verify order appears)
9. **Truck Owner views truck orders** (sees new order)
10. **Truck Owner views order details** (sees customer info)
11. **Truck Owner updates order status** (pending → preparing → ready → completed)
12. **Customer views order details** (sees updated status)

---

## ⚠️ Common Issues & Solutions

### Issue 1: "User not found" error
**Solution:** Ensure you're using the correct session_token from the login response

### Issue 2: "Truck owner must have a truck" error
**Solution:** Run the SQL INSERT statement to create a truck for the owner

### Issue 3: "Cart is empty" when placing order
**Solution:** Add items to cart before attempting to place an order

### Issue 4: "Menu item not found or does not belong to your truck"
**Solution:** Ensure you're using the correct itemId and logged in as the correct truck owner

### Issue 5: Database connection error
**Solution:** Check PostgreSQL is running and .env PASSWORD is correct

---

## 📊 API Endpoint Summary

| Method | Endpoint | Role | Auth Required |
|--------|----------|------|---------------|
| POST | `/api/v1/menuItem/new` | Truck Owner | ✅ |
| GET | `/api/v1/menuItem/view` | Truck Owner | ✅ |
| GET | `/api/v1/menuItem/view/:itemId` | Truck Owner | ✅ |
| PUT | `/api/v1/menuItem/edit/:itemId` | Truck Owner | ✅ |
| DELETE | `/api/v1/menuItem/delete/:itemId` | Truck Owner | ✅ |
| GET | `/api/v1/trucks/view` | Public | ❌ |
| GET | `/api/v1/trucks/myTruck` | Truck Owner | ✅ |
| PUT | `/api/v1/trucks/updateOrderStatus` | Truck Owner | ✅ |
| GET | `/api/v1/menuItem/truck/:truckId` | Public | ❌ |
| GET | `/api/v1/menuItem/truck/:truckId/category/:category` | Public | ❌ |
| POST | `/api/v1/cart/new` | Customer | ✅ |
| GET | `/api/v1/cart/view` | Customer | ✅ |
| PUT | `/api/v1/cart/edit/:cartId` | Customer | ✅ |
| DELETE | `/api/v1/cart/delete/:cartId` | Customer | ✅ |
| POST | `/api/v1/order/new` | Customer | ✅ |
| GET | `/api/v1/order/myOrders` | Customer | ✅ |
| GET | `/api/v1/order/details/:orderId` | Customer | ✅ |
| GET | `/api/v1/order/truckOwner/:orderId` | Truck Owner | ✅ |
| GET | `/api/v1/order/truckOrders` | Truck Owner | ✅ |
| PUT | `/api/v1/order/updateStatus/:orderId` | Truck Owner | ✅ |

---

## ✅ Checklist

- [ ] PostgreSQL is running
- [ ] Database schema created (FoodTruck)
- [ ] All tables created from scripts.sql
- [ ] .env file configured with correct password
- [ ] Server started successfully (npm run server)
- [ ] Thunder Client installed in VS Code
- [ ] Truck Owner user registered
- [ ] Customer user registered
- [ ] Both users logged in (tokens saved)
- [ ] Truck created for truck owner
- [ ] All 20 endpoints tested successfully

---

## 🎯 Success Criteria

Your backend is fully functional when:
1. ✅ All 20 endpoints return expected responses
2. ✅ Role-based access control works (customers can't access truck owner endpoints and vice versa)
3. ✅ Cart-to-order flow works seamlessly
4. ✅ Database relationships are maintained (cascading deletes work)
5. ✅ Error messages are clear and helpful
6. ✅ No server crashes or unhandled errors

---

**🎉 Congratulations! Your backend is now complete and ready for production!**
