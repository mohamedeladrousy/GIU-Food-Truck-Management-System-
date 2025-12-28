# 🚀 Quick Start Guide - Food Truck Management System

## Complete System Setup in 5 Minutes

### ✅ Prerequisites Checklist
- [ ] PostgreSQL installed and running
- [ ] Node.js installed
- [ ] VS Code installed
- [ ] pgAdmin4 installed

---

## 📝 Step-by-Step Setup

### Step 1: Database Setup (2 minutes)

1. **Open pgAdmin4**
2. **Register Server:**
   - Name: `db_server`
   - Host: `localhost`
   - Password: Your PostgreSQL password

3. **Create Schema:**
   - Right-click on `postgres` database → Query Tool
   - Open `connectors/scripts.sql`
   - Copy all content and execute

4. **Verify Tables Created:**
   - Expand `postgres` → `Schemas` → `FoodTruck` → `Tables`
   - Should see: Users, Trucks, MenuItems, Orders, OrderItems, Carts, Sessions

---

### Step 2: Backend Configuration (1 minute)

1. **Update `.env` file:**
   ```
   PASSWORD=your_postgres_password
   PORT=3001
   ```

2. **Install Dependencies (if not done):**
   ```bash
   npm install
   ```

---

### Step 3: Start the Server (30 seconds)

```bash
npm run server
```

**Expected Output:**
```
Server is now listening at port 3001 on http://localhost:3001/
```

---

### Step 4: Access the Application (30 seconds)

Open your browser and go to: **http://localhost:3001**

---

## 👥 Create Test Users

### Register Truck Owner

1. Click **"Register"** on login page
2. Fill in:
   - **Name:** John's Food Truck
   - **Birth Date:** 1990-01-01
   - **Role:** Truck Owner
   - **Email:** john@foodtruck.com
   - **Password:** password123
3. Click **"Register"**

### Register Customer

1. Click **"Register"** on login page
2. Fill in:
   - **Name:** Alice Customer
   - **Birth Date:** 1995-05-15
   - **Role:** Customer
   - **Email:** alice@customer.com
   - **Password:** password123
3. Click **"Register"**

---

## 🚚 Create a Truck (Truck Owner Only)

**Run this SQL in pgAdmin4 Query Tool:**

```sql
-- Replace ownerId with the userId of your truck owner (usually 1 if first user)
INSERT INTO "FoodTruck"."Trucks" ("truckName", "truckLogo", "ownerId", "truckStatus", "orderStatus")
VALUES ('John''s Tacos', 'https://via.placeholder.com/150', 1, 'available', 'available');
```

**To find the correct ownerId:**
```sql
SELECT "userId", name, email, role FROM "FoodTruck"."Users" WHERE role = 'truckOwner';
```

---

## 🎯 Test the Complete System

### As Truck Owner (john@foodtruck.com)

1. **Login** with truck owner credentials
2. **Go to "My Menu"**
3. **Click "Add New Menu Item"**
4. **Add a menu item:**
   - Name: Beef Taco
   - Description: Delicious beef taco
   - Price: 5.99
   - Category: Tacos
   - Status: Available
5. **Add 2-3 more items** in different categories
6. **Go to "Truck Settings"**
7. **Verify truck status** is "Available"

### As Customer (alice@customer.com)

1. **Logout** from truck owner account
2. **Login** with customer credentials
3. **Click "Browse Trucks"**
4. **Click "View Menu"** on John's Tacos
5. **Add items to cart** (try different quantities)
6. **Go to "My Cart"**
7. **Update quantities** or remove items
8. **Click "Proceed to Checkout"**
9. **Place order** (optionally set pickup time)
10. **Go to "My Orders"** to see your order

### Back to Truck Owner

1. **Logout** and login as truck owner
2. **Go to "Orders"**
3. **See the customer's order**
4. **Click "View"** to see order details
5. **Update status** from Pending → Preparing → Ready → Completed

---

## 📱 Page Navigation Guide

### Customer Pages
- **Dashboard** → Main hub with quick access cards
- **Browse Trucks** → See all available food trucks
- **Truck Menu** → View menu, filter by category, add to cart
- **My Cart** → Review cart, update quantities, checkout
- **My Orders** → Track order status and history

### Truck Owner Pages
- **Dashboard** → Main hub with quick access cards
- **My Menu** → Add, edit, delete menu items
- **Orders** → View and manage customer orders
- **Truck Settings** → Update truck availability

---

## 🎨 Features to Try

### Customer Features
✅ Browse multiple trucks (create more trucks to test)
✅ Filter menu by category
✅ Add multiple items to cart
✅ Update cart quantities
✅ Remove items from cart
✅ Place order with scheduled pickup time
✅ View order status updates in real-time

### Truck Owner Features
✅ Create menu items in different categories
✅ Edit menu item prices and descriptions
✅ Delete menu items
✅ View all incoming orders
✅ Update order status through workflow
✅ Change truck availability (Available/Busy/Unavailable)

---

## 🔧 Troubleshooting

### Server won't start
**Error:** `ECONNREFUSED` or database connection error
**Solution:** 
- Check PostgreSQL is running
- Verify `.env` password is correct
- Ensure database schema is created

### Can't login
**Error:** "user does not exist"
**Solution:** 
- Register a new user first
- Check email is correct
- Verify user exists in database:
  ```sql
  SELECT * FROM "FoodTruck"."Users";
  ```

### "Truck owner must have a truck" error
**Solution:** 
- Run the SQL INSERT statement to create a truck
- Verify ownerId matches your user's userId

### Menu items not showing
**Solution:** 
- Login as truck owner
- Add menu items via "My Menu" page
- Verify items exist:
  ```sql
  SELECT * FROM "FoodTruck"."MenuItems";
  ```

### Cart is empty when placing order
**Solution:** 
- Add items to cart first
- Verify items are in cart via "My Cart" page

---

## 📊 Database Quick Checks

### View all users
```sql
SELECT "userId", name, email, role FROM "FoodTruck"."Users";
```

### View all trucks
```sql
SELECT * FROM "FoodTruck"."Trucks";
```

### View all menu items
```sql
SELECT m.*, t."truckName" 
FROM "FoodTruck"."MenuItems" m
JOIN "FoodTruck"."Trucks" t ON m."truckId" = t."truckId";
```

### View all orders
```sql
SELECT o.*, u.name as "customerName", t."truckName"
FROM "FoodTruck"."Orders" o
JOIN "FoodTruck"."Users" u ON o."userId" = u."userId"
JOIN "FoodTruck"."Trucks" t ON o."truckId" = t."truckId";
```

---

## 🎯 Complete Test Scenario (5 minutes)

1. **Setup** (if not done):
   - Create truck owner user
   - Create customer user
   - Create truck via SQL
   
2. **Truck Owner Actions**:
   - Login as truck owner
   - Add 5 menu items (mix of categories: Tacos, Burgers, Drinks)
   - Set truck status to "Available"
   
3. **Customer Actions**:
   - Login as customer
   - Browse trucks
   - View John's Tacos menu
   - Filter by "Tacos" category
   - Add 2 Beef Tacos to cart
   - Add 1 Burger to cart
   - Go to cart
   - Update Beef Taco quantity to 3
   - Checkout with scheduled pickup time
   
4. **Truck Owner Response**:
   - Login as truck owner
   - Go to Orders
   - See new order from Alice
   - View order details
   - Update status: Pending → Preparing
   - Wait 1 minute
   - Update status: Preparing → Ready
   - Update status: Ready → Completed
   
5. **Customer Verification**:
   - Login as customer
   - Go to My Orders
   - See order status is "Completed"
   - View order details

---

## 📚 Additional Resources

- **Backend API Documentation:** `API_TESTING_GUIDE.md`
- **Frontend Documentation:** `FRONTEND_DOCUMENTATION.md`
- **Implementation Summary:** `IMPLEMENTATION_SUMMARY.md`

---

## ✅ Success Checklist

- [ ] Server starts without errors
- [ ] Can register users (both roles)
- [ ] Can login successfully
- [ ] Truck owner can add menu items
- [ ] Customer can browse trucks
- [ ] Customer can add items to cart
- [ ] Customer can place orders
- [ ] Truck owner can view orders
- [ ] Truck owner can update order status
- [ ] All navigation links work
- [ ] No console errors in browser

---

## 🎉 You're All Set!

Your Food Truck Management System is now fully operational with:
- ✅ Complete backend with 20 API endpoints
- ✅ Full frontend with 11 pages
- ✅ Role-based access control
- ✅ Real-time updates
- ✅ Responsive design

**Enjoy your Food Truck Management System!** 🚀🌮🍔
