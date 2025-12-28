# GIU Food Truck Management System - Frontend Documentation

## 📋 Overview

This document provides comprehensive information about the frontend implementation of the Food Truck Management System. The frontend is built using **Bootstrap 3**, **jQuery**, and **Hogan.js (HJS)** templating engine, fully integrated with all 20 backend API endpoints.

---

## 🎨 Frontend Architecture

### Technology Stack
- **Template Engine:** Hogan.js (HJS)
- **CSS Framework:** Bootstrap 3
- **JavaScript Library:** jQuery 2.2.0
- **AJAX:** jQuery AJAX for API communication

### File Structure
```
Backend/
├── views/                          # HJS Template Files
│   ├── login.hjs                   # Login page
│   ├── register.hjs                # Registration page (with role selection)
│   ├── customerHomepage.hjs        # Customer dashboard
│   ├── customerBrowseTrucks.hjs    # Browse available trucks
│   ├── customerTruckMenu.hjs       # View truck menu & add to cart
│   ├── customerCart.hjs            # Shopping cart & checkout
│   ├── customerOrders.hjs          # Customer order history
│   ├── truckOwnerHomePage.hjs      # Truck owner dashboard
│   ├── truckOwnerMenu.hjs          # Menu management
│   ├── truckOwnerOrders.hjs        # Order management
│   └── truckOwnerSettings.hjs      # Truck settings
│
├── public/
│   ├── src/                        # JavaScript Files
│   │   ├── login.js                # Login functionality
│   │   ├── register.js             # Registration with role
│   │   ├── customerBrowseTrucks.js # Browse trucks logic
│   │   ├── customerTruckMenu.js    # Menu viewing & cart addition
│   │   ├── customerCart.js         # Cart management & checkout
│   │   ├── customerOrders.js       # Order tracking
│   │   ├── truckOwnerMenu.js       # Menu CRUD operations
│   │   ├── truckOwnerOrders.js     # Order management
│   │   └── truckOwnerSettings.js   # Truck settings
│   │
│   └── styles/                     # CSS Files
│       ├── bootstrap.min.css       # Bootstrap 3
│       └── style.css               # Custom styles
```

---

## 🔐 Authentication & Authorization

### User Roles
1. **Customer** - Browse trucks, order food, manage cart
2. **Truck Owner** - Manage menu, view/update orders, truck settings

### Session Management
- Session tokens stored in cookies
- Automatic redirection based on role after login
- Protected routes check user role before rendering

---

## 📄 Page Descriptions

### Public Pages (No Authentication Required)

#### 1. Login Page (`/`)
- **File:** `views/login.hjs`
- **Script:** `public/src/login.js`
- **Features:**
  - Email and password authentication
  - Redirects to `/dashboard` after successful login
  - Link to registration page

#### 2. Registration Page (`/register`)
- **File:** `views/register.hjs`
- **Script:** `public/src/register.js`
- **Features:**
  - User registration with role selection (Customer/Truck Owner)
  - Fields: Name, Birth Date, Role, Email, Password
  - Redirects to login after successful registration

---

### Customer Pages (Requires Customer Role)

#### 3. Customer Dashboard (`/dashboard`)
- **File:** `views/customerHomepage.hjs`
- **Features:**
  - Welcome message with user name
  - Quick access cards to:
    - Browse Food Trucks
    - My Cart
    - My Orders

#### 4. Browse Trucks (`/customer/browse-trucks`)
- **File:** `views/customerBrowseTrucks.hjs`
- **Script:** `public/src/customerBrowseTrucks.js`
- **API Endpoint:** `GET /api/v1/trucks/view`
- **Features:**
  - Grid view of all available food trucks
  - Truck status badges (Open/Closed)
  - Menu item count for each truck
  - Click to view truck menu
  - Cart badge showing item count

#### 5. View Truck Menu (`/customer/truck-menu/:truckId`)
- **File:** `views/customerTruckMenu.hjs`
- **Script:** `public/src/customerTruckMenu.js`
- **API Endpoints:**
  - `GET /api/v1/menuItem/truck/:truckId`
  - `POST /api/v1/cart/new`
- **Features:**
  - Display truck information
  - Category filter sidebar
  - Menu items with prices and descriptions
  - Quantity selector
  - Add to cart functionality
  - Real-time cart badge updates

#### 6. Shopping Cart (`/customer/cart`)
- **File:** `views/customerCart.hjs`
- **Script:** `public/src/customerCart.js`
- **API Endpoints:**
  - `GET /api/v1/cart/view`
  - `PUT /api/v1/cart/edit/:cartId`
  - `DELETE /api/v1/cart/delete/:cartId`
  - `POST /api/v1/order/new`
- **Features:**
  - View all cart items with details
  - Update item quantities
  - Remove items from cart
  - Order summary with total price
  - Checkout with optional scheduled pickup time
  - Cart automatically clears after order placement

#### 7. My Orders (`/customer/orders`)
- **File:** `views/customerOrders.hjs`
- **Script:** `public/src/customerOrders.js`
- **API Endpoints:**
  - `GET /api/v1/order/myOrders`
  - `GET /api/v1/order/details/:orderId`
- **Features:**
  - List of all customer orders
  - Order status with color-coded badges
  - View detailed order information
  - Order items breakdown
  - Pickup time information

---

### Truck Owner Pages (Requires Truck Owner Role)

#### 8. Truck Owner Dashboard (`/dashboard`)
- **File:** `views/truckOwnerHomePage.hjs`
- **Features:**
  - Welcome message with owner name
  - Quick access cards to:
    - Menu Management
    - Order Management
    - Truck Settings

#### 9. Menu Management (`/truck-owner/menu`)
- **File:** `views/truckOwnerMenu.hjs`
- **Script:** `public/src/truckOwnerMenu.js`
- **API Endpoints:**
  - `GET /api/v1/menuItem/view`
  - `POST /api/v1/menuItem/new`
  - `GET /api/v1/menuItem/view/:itemId`
  - `PUT /api/v1/menuItem/edit/:itemId`
  - `DELETE /api/v1/menuItem/delete/:itemId`
- **Features:**
  - Table view of all menu items
  - Add new menu item (modal)
  - Edit existing items (modal)
  - Delete items with confirmation
  - Status badges (Available/Unavailable)
  - Category and price display

#### 10. Order Management (`/truck-owner/orders`)
- **File:** `views/truckOwnerOrders.hjs`
- **Script:** `public/src/truckOwnerOrders.js`
- **API Endpoints:**
  - `GET /api/v1/order/truckOrders`
  - `GET /api/v1/order/truckOwner/:orderId`
  - `PUT /api/v1/order/updateStatus/:orderId`
- **Features:**
  - List of all truck orders
  - Customer information display
  - Status update dropdown (Pending, Preparing, Ready, Completed, Cancelled)
  - View detailed order information (modal)
  - Order items breakdown
  - Real-time status updates

#### 11. Truck Settings (`/truck-owner/truck-settings`)
- **File:** `views/truckOwnerSettings.hjs`
- **Script:** `public/src/truckOwnerSettings.js`
- **API Endpoints:**
  - `GET /api/v1/trucks/myTruck`
  - `PUT /api/v1/trucks/updateOrderStatus`
- **Features:**
  - View truck information
  - Update truck availability status
  - Status options: Available, Busy, Unavailable

---

## 🔄 API Integration

### AJAX Request Format
All API requests use jQuery AJAX with the following pattern:

```javascript
$.ajax({
    type: "GET/POST/PUT/DELETE",
    url: '/api/v1/endpoint',
    contentType: 'application/json',  // For POST/PUT
    data: JSON.stringify(data),       // For POST/PUT
    success: function(response) {
        // Handle success
    },
    error: function(error) {
        // Handle error
        alert(`Error: ${error.responseJSON?.error || error.responseText}`);
    }
});
```

### Session Management
- Session tokens are automatically included in requests via cookies
- No manual token management required in JavaScript
- Backend handles authentication via middleware

---

## 🎨 UI Components

### Navigation Bar
- Consistent across all pages
- Role-specific menu items
- Active page highlighting
- Logout confirmation

### Modals
- Add/Edit Menu Items
- Order Details
- Checkout

### Status Badges
- **Green (Success):** Available, Completed, Open
- **Yellow (Warning):** Pending, Busy
- **Blue (Info):** Preparing, Ready
- **Red (Danger):** Unavailable, Cancelled, Closed

### Forms
- Bootstrap form styling
- Client-side validation
- Required field indicators
- Inline error messages

---

## 📱 Responsive Design

All pages are responsive using Bootstrap 3 grid system:
- **Desktop:** Full-width layouts with sidebars
- **Tablet:** Stacked columns
- **Mobile:** Single column layout

---

## 🔧 Key JavaScript Functions

### Customer Functions

#### Browse Trucks
```javascript
loadTrucks()              // Fetch and display all trucks
displayTrucks(trucks)     // Render truck cards
updateCartBadge()         // Update cart item count
```

#### Truck Menu
```javascript
loadTruckMenu()           // Fetch truck menu
displayMenuItems(items)   // Render menu items
filterByCategory(cat)     // Filter by category
addToCart(itemId)         // Add item to cart
```

#### Cart
```javascript
loadCart()                // Fetch cart items
updateQuantity(cartId)    // Update item quantity
removeFromCart(cartId)    // Remove item
placeOrder()              // Checkout and place order
```

#### Orders
```javascript
loadOrders()              // Fetch customer orders
viewOrderDetails(id)      // View order details
displayOrderDetails()     // Render order modal
```

### Truck Owner Functions

#### Menu Management
```javascript
loadMenuItems()           // Fetch menu items
editMenuItem(itemId)      // Load item for editing
deleteMenuItem(itemId)    // Delete menu item
displayMenuItems(items)   // Render menu table
```

#### Order Management
```javascript
loadOrders()              // Fetch truck orders
viewOrderDetails(id)      // View order details
updateOrderStatus(id)     // Update order status
```

#### Truck Settings
```javascript
loadTruckInfo()           // Fetch truck information
updateTruckStatus()       // Update availability
```

---

## 🚀 Getting Started

### 1. Start the Server
```bash
npm run server
```

### 2. Access the Application
Open browser and navigate to: `http://localhost:3001`

### 3. Register Users
1. Click "Register" on login page
2. Fill in details and select role (Customer or Truck Owner)
3. Submit registration

### 4. Create Truck (For Truck Owners)
Run this SQL in pgAdmin:
```sql
INSERT INTO "FoodTruck"."Trucks" ("truckName", "truckLogo", "ownerId", "truckStatus", "orderStatus")
VALUES ('Your Truck Name', 'https://example.com/logo.png', 1, 'available', 'available');
```

### 5. Login and Use
- **Customers:** Browse trucks → View menu → Add to cart → Checkout
- **Truck Owners:** Manage menu → View orders → Update status

---

## 🎯 User Workflows

### Customer Workflow
1. **Register** as customer
2. **Login** to dashboard
3. **Browse** available food trucks
4. **View** truck menu and filter by category
5. **Add items** to cart
6. **Review** cart and update quantities
7. **Checkout** with optional pickup time
8. **Track** order status in My Orders

### Truck Owner Workflow
1. **Register** as truck owner
2. **Login** to dashboard
3. **Create** truck (via SQL)
4. **Add** menu items
5. **Manage** menu (edit/delete items)
6. **View** incoming orders
7. **Update** order status (pending → preparing → ready → completed)
8. **Manage** truck availability

---

## 🔍 Testing Guide

### Test Customer Features
1. ✅ Register as customer
2. ✅ Browse trucks (should see available trucks)
3. ✅ View truck menu (should see menu items)
4. ✅ Add items to cart (cart badge updates)
5. ✅ View cart (items displayed with totals)
6. ✅ Update quantities (totals recalculate)
7. ✅ Remove items (cart updates)
8. ✅ Place order (redirects to orders page)
9. ✅ View order details (shows all information)

### Test Truck Owner Features
1. ✅ Register as truck owner
2. ✅ Create truck via SQL
3. ✅ Add menu items (form validation works)
4. ✅ Edit menu items (pre-fills form)
5. ✅ Delete menu items (confirmation dialog)
6. ✅ View orders (shows customer orders)
7. ✅ Update order status (status changes)
8. ✅ View order details (shows items)
9. ✅ Update truck status (availability changes)

---

## 🐛 Common Issues & Solutions

### Issue 1: Cart badge not updating
**Solution:** Ensure `updateCartBadge()` is called after cart operations

### Issue 2: Modal not closing after save
**Solution:** Call `$('#modalId').modal('hide')` in success callback

### Issue 3: 403 Forbidden on page access
**Solution:** User is accessing wrong role's page - check role in backend

### Issue 4: Items not displaying
**Solution:** Check browser console for AJAX errors, verify API endpoint

### Issue 5: Session expired
**Solution:** Login again - sessions expire after configured time

---

## 📊 Page-to-API Mapping

| Page | API Endpoints Used |
|------|-------------------|
| **Login** | POST `/api/v1/user/login` |
| **Register** | POST `/api/v1/user` |
| **Browse Trucks** | GET `/api/v1/trucks/view` |
| **Truck Menu** | GET `/api/v1/menuItem/truck/:truckId`<br>POST `/api/v1/cart/new` |
| **Cart** | GET `/api/v1/cart/view`<br>PUT `/api/v1/cart/edit/:cartId`<br>DELETE `/api/v1/cart/delete/:cartId`<br>POST `/api/v1/order/new` |
| **Customer Orders** | GET `/api/v1/order/myOrders`<br>GET `/api/v1/order/details/:orderId` |
| **Menu Management** | GET `/api/v1/menuItem/view`<br>POST `/api/v1/menuItem/new`<br>GET `/api/v1/menuItem/view/:itemId`<br>PUT `/api/v1/menuItem/edit/:itemId`<br>DELETE `/api/v1/menuItem/delete/:itemId` |
| **Order Management** | GET `/api/v1/order/truckOrders`<br>GET `/api/v1/order/truckOwner/:orderId`<br>PUT `/api/v1/order/updateStatus/:orderId` |
| **Truck Settings** | GET `/api/v1/trucks/myTruck`<br>PUT `/api/v1/trucks/updateOrderStatus` |

---

## ✅ Features Implemented

### Customer Features
- ✅ User registration with role selection
- ✅ Browse all available food trucks
- ✅ View truck menus with category filtering
- ✅ Add items to shopping cart
- ✅ Update cart quantities
- ✅ Remove items from cart
- ✅ Place orders with optional pickup time
- ✅ View order history
- ✅ Track order status
- ✅ View detailed order information

### Truck Owner Features
- ✅ User registration as truck owner
- ✅ Menu item CRUD operations
- ✅ View all truck orders
- ✅ Update order status
- ✅ View detailed order information
- ✅ Update truck availability
- ✅ View truck information

### UI/UX Features
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Bootstrap 3 styling
- ✅ Modal dialogs for forms
- ✅ Status badges with color coding
- ✅ Real-time cart badge updates
- ✅ Confirmation dialogs for destructive actions
- ✅ Error handling with user-friendly messages
- ✅ Loading states
- ✅ Navigation breadcrumbs
- ✅ Role-based navigation menus

---

## 🎉 Summary

The frontend is fully functional with:
- **11 pages** (2 public + 4 customer + 4 truck owner + 1 shared dashboard)
- **9 JavaScript files** for API integration
- **Complete integration** with all 20 backend API endpoints
- **Role-based access control** on frontend routes
- **Responsive design** for all devices
- **User-friendly interface** with Bootstrap 3

**Your Food Truck Management System is now complete and ready to use!** 🚀
