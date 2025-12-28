const db = require('../../connectors/db');
const { getUser } = require('../../utils/session');
const { requireRole } = require('../../middleware/roleAuth');

function handlePrivateBackendApi(app) {
  
  // ============================================
  // MENU ITEM MANAGEMENT (Truck Owner Only)
  // ============================================

  // POST /api/v1/menuItem/new - Create menu item
  app.post('/api/v1/menuItem/new', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { name, description, price, category, status } = req.body;

      if (!name || !price || !category) {
        return res.status(400).json({ error: 'Name, price, and category are required' });
      }

      if (!user.truckId) {
        return res.status(400).json({ error: 'Truck owner must have a truck to add menu items' });
      }

      const newMenuItem = {
        truckId: user.truckId,
        name,
        description: description || null,
        price: parseFloat(price),
        category,
        status: status || 'available'
      };

      const menuItem = await db('FoodTruck.MenuItems').insert(newMenuItem).returning('*');
      return res.status(201).json({ 
        message: 'Menu item created successfully', 
        menuItem: menuItem[0] 
      });
    } catch (error) {
      console.error('Error creating menu item:', error.message);
      return res.status(500).json({ error: 'Failed to create menu item' });
    }
  });

  // GET /api/v1/menuItem/view - View my menu items
  app.get('/api/v1/menuItem/view', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;

      if (!user.truckId) {
        return res.status(400).json({ error: 'Truck owner must have a truck' });
      }

      const menuItems = await db.select('*')
        .from('FoodTruck.MenuItems')
        .where('truckId', user.truckId)
        .orderBy('createdAt', 'desc');

      return res.status(200).json({ 
        truckId: user.truckId,
        truckName: user.truckName,
        menuItems 
      });
    } catch (error) {
      console.error('Error fetching menu items:', error.message);
      return res.status(500).json({ error: 'Failed to fetch menu items' });
    }
  });

  // GET /api/v1/menuItem/view/:itemId - View specific menu item
  app.get('/api/v1/menuItem/view/:itemId', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { itemId } = req.params;

      const menuItem = await db.select('*')
        .from('FoodTruck.MenuItems')
        .where({ itemId: parseInt(itemId), truckId: user.truckId })
        .first();

      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found or does not belong to your truck' });
      }

      return res.status(200).json({ menuItem });
    } catch (error) {
      console.error('Error fetching menu item:', error.message);
      return res.status(500).json({ error: 'Failed to fetch menu item' });
    }
  });

  // PUT /api/v1/menuItem/edit/:itemId - Edit menu item
  app.put('/api/v1/menuItem/edit/:itemId', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { itemId } = req.params;
      const { name, description, price, category, status } = req.body;

      const menuItem = await db.select('*')
        .from('FoodTruck.MenuItems')
        .where({ itemId: parseInt(itemId), truckId: user.truckId })
        .first();

      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found or does not belong to your truck' });
      }

      const updates = {};
      if (name !== undefined) updates.name = name;
      if (description !== undefined) updates.description = description;
      if (price !== undefined) updates.price = parseFloat(price);
      if (category !== undefined) updates.category = category;
      if (status !== undefined) updates.status = status;

      const updatedMenuItem = await db('FoodTruck.MenuItems')
        .where('itemId', parseInt(itemId))
        .update(updates)
        .returning('*');

      return res.status(200).json({ 
        message: 'Menu item updated successfully', 
        menuItem: updatedMenuItem[0] 
      });
    } catch (error) {
      console.error('Error updating menu item:', error.message);
      return res.status(500).json({ error: 'Failed to update menu item' });
    }
  });

  // DELETE /api/v1/menuItem/delete/:itemId - Delete menu item
  app.delete('/api/v1/menuItem/delete/:itemId', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { itemId } = req.params;

      const menuItem = await db.select('*')
        .from('FoodTruck.MenuItems')
        .where({ itemId: parseInt(itemId), truckId: user.truckId })
        .first();

      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found or does not belong to your truck' });
      }

      await db('FoodTruck.MenuItems').where('itemId', parseInt(itemId)).del();

      return res.status(200).json({ 
        message: 'Menu item deleted successfully',
        deletedItemId: parseInt(itemId)
      });
    } catch (error) {
      console.error('Error deleting menu item:', error.message);
      return res.status(500).json({ error: 'Failed to delete menu item' });
    }
  });

  // ============================================
  // TRUCK MANAGEMENT
  // ============================================

  // PUT /api/v1/trucks/updateOrderStatus - Update truck availability (Truck Owner)
  app.put('/api/v1/trucks/updateOrderStatus', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { orderStatus } = req.body;

      if (!orderStatus) {
        return res.status(400).json({ error: 'orderStatus is required' });
      }

      const validStatuses = ['available', 'unavailable', 'busy'];
      if (!validStatuses.includes(orderStatus)) {
        return res.status(400).json({ 
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
        });
      }

      if (!user.truckId) {
        return res.status(400).json({ error: 'Truck owner must have a truck' });
      }

      const updatedTruck = await db('FoodTruck.Trucks')
        .where('truckId', user.truckId)
        .update({ orderStatus })
        .returning('*');

      return res.status(200).json({ 
        message: 'Truck availability updated successfully', 
        truck: updatedTruck[0] 
      });
    } catch (error) {
      console.error('Error updating truck status:', error.message);
      return res.status(500).json({ error: 'Failed to update truck status' });
    }
  });

  // GET /api/v1/trucks/myTruck - View my truck info (Truck Owner)
  app.get('/api/v1/trucks/myTruck', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;

      if (!user.truckId) {
        return res.status(404).json({ error: 'No truck found for this owner' });
      }

      const truck = await db.select('*')
        .from('FoodTruck.Trucks')
        .where('truckId', user.truckId)
        .first();

      return res.status(200).json({ truck });
    } catch (error) {
      console.error('Error fetching truck info:', error.message);
      return res.status(500).json({ error: 'Failed to fetch truck info' });
    }
  });

  // ============================================
  // CART MANAGEMENT (Customer Only)
  // ============================================

  // POST /api/v1/cart/new - Add item to cart
  app.post('/api/v1/cart/new', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;
      const { itemId, quantity } = req.body;

      if (!itemId || !quantity) {
        return res.status(400).json({ error: 'itemId and quantity are required' });
      }

      if (quantity <= 0) {
        return res.status(400).json({ error: 'Quantity must be greater than 0' });
      }

      const menuItem = await db.select('*')
        .from('FoodTruck.MenuItems')
        .where('itemId', parseInt(itemId))
        .first();

      if (!menuItem) {
        return res.status(404).json({ error: 'Menu item not found' });
      }

      if (menuItem.status !== 'available') {
        return res.status(400).json({ error: 'Menu item is not available' });
      }

      const existingCartItem = await db.select('*')
        .from('FoodTruck.Carts')
        .where({ userId: user.userId, itemId: parseInt(itemId) })
        .first();

      if (existingCartItem) {
        const updatedCart = await db('FoodTruck.Carts')
          .where('cartId', existingCartItem.cartId)
          .update({ 
            quantity: existingCartItem.quantity + parseInt(quantity),
            price: menuItem.price
          })
          .returning('*');

        return res.status(200).json({ 
          message: 'Cart item quantity updated', 
          cartItem: updatedCart[0] 
        });
      }

      const newCartItem = {
        userId: user.userId,
        itemId: parseInt(itemId),
        quantity: parseInt(quantity),
        price: menuItem.price
      };

      const cartItem = await db('FoodTruck.Carts').insert(newCartItem).returning('*');

      return res.status(201).json({ 
        message: 'Item added to cart successfully', 
        cartItem: cartItem[0] 
      });
    } catch (error) {
      console.error('Error adding to cart:', error.message);
      return res.status(500).json({ error: 'Failed to add item to cart' });
    }
  });

  // GET /api/v1/cart/view - View cart
  app.get('/api/v1/cart/view', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;

      const cartItems = await db.select(
        'c.cartId',
        'c.quantity',
        'c.price',
        'm.itemId',
        'm.name',
        'm.description',
        'm.category',
        'm.truckId',
        't.truckName'
      )
        .from({ c: 'FoodTruck.Carts' })
        .where('c.userId', user.userId)
        .innerJoin('FoodTruck.MenuItems as m', 'c.itemId', 'm.itemId')
        .innerJoin('FoodTruck.Trucks as t', 'm.truckId', 't.truckId');

      const totalPrice = cartItems.reduce((sum, item) => {
        return sum + (parseFloat(item.price) * item.quantity);
      }, 0);

      return res.status(200).json({ 
        cartItems,
        totalPrice: totalPrice.toFixed(2),
        itemCount: cartItems.length
      });
    } catch (error) {
      console.error('Error fetching cart:', error.message);
      return res.status(500).json({ error: 'Failed to fetch cart' });
    }
  });

  // PUT /api/v1/cart/edit/:cartId - Update cart quantity
  app.put('/api/v1/cart/edit/:cartId', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;
      const { cartId } = req.params;
      const { quantity } = req.body;

      if (!quantity) {
        return res.status(400).json({ error: 'Quantity is required' });
      }

      if (quantity <= 0) {
        return res.status(400).json({ error: 'Quantity must be greater than 0' });
      }

      const cartItem = await db.select('*')
        .from('FoodTruck.Carts')
        .where({ cartId: parseInt(cartId), userId: user.userId })
        .first();

      if (!cartItem) {
        return res.status(404).json({ error: 'Cart item not found' });
      }

      const updatedCart = await db('FoodTruck.Carts')
        .where('cartId', parseInt(cartId))
        .update({ quantity: parseInt(quantity) })
        .returning('*');

      return res.status(200).json({ 
        message: 'Cart quantity updated successfully', 
        cartItem: updatedCart[0] 
      });
    } catch (error) {
      console.error('Error updating cart:', error.message);
      return res.status(500).json({ error: 'Failed to update cart' });
    }
  });

  // DELETE /api/v1/cart/delete/:cartId - Remove from cart
  app.delete('/api/v1/cart/delete/:cartId', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;
      const { cartId } = req.params;

      const cartItem = await db.select('*')
        .from('FoodTruck.Carts')
        .where({ cartId: parseInt(cartId), userId: user.userId })
        .first();

      if (!cartItem) {
        return res.status(404).json({ error: 'Cart item not found' });
      }

      await db('FoodTruck.Carts').where('cartId', parseInt(cartId)).del();

      return res.status(200).json({ 
        message: 'Item removed from cart successfully',
        deletedCartId: parseInt(cartId)
      });
    } catch (error) {
      console.error('Error removing from cart:', error.message);
      return res.status(500).json({ error: 'Failed to remove item from cart' });
    }
  });

  // ============================================
  // ORDER MANAGEMENT
  // ============================================

  // POST /api/v1/order/new - Place order (Customer)
  app.post('/api/v1/order/new', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;
      const { scheduledPickupTime } = req.body;

      const cartItems = await db.select('*')
        .from('FoodTruck.Carts')
        .where('userId', user.userId);

      if (cartItems.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }

      const truckIds = [...new Set(cartItems.map(item => {
        return db.select('truckId').from('FoodTruck.MenuItems').where('itemId', item.itemId).first();
      }))];

      const resolvedTruckIds = await Promise.all(truckIds);
      const uniqueTruckIds = [...new Set(resolvedTruckIds.map(t => t.truckId))];

      if (uniqueTruckIds.length > 1) {
        return res.status(400).json({ error: 'Cart contains items from multiple trucks. Please order from one truck at a time.' });
      }

      const truckId = uniqueTruckIds[0];

      const totalPrice = cartItems.reduce((sum, item) => {
        return sum + (parseFloat(item.price) * item.quantity);
      }, 0);

      const estimatedEarliestPickup = new Date(Date.now() + 30 * 60000);

      const newOrder = {
        userId: user.userId,
        truckId: truckId,
        orderStatus: 'pending',
        totalPrice: totalPrice.toFixed(2),
        scheduledPickupTime: scheduledPickupTime || null,
        estimatedEarliestPickup
      };

      const order = await db('FoodTruck.Orders').insert(newOrder).returning('*');
      const orderId = order[0].orderId;

      const orderItems = cartItems.map(item => ({
        orderId: orderId,
        itemId: item.itemId,
        quantity: item.quantity,
        price: item.price
      }));

      await db('FoodTruck.OrderItems').insert(orderItems);

      await db('FoodTruck.Carts').where('userId', user.userId).del();

      return res.status(201).json({ 
        message: 'Order placed successfully', 
        order: order[0],
        orderItems
      });
    } catch (error) {
      console.error('Error placing order:', error.message);
      return res.status(500).json({ error: 'Failed to place order' });
    }
  });

  // GET /api/v1/order/myOrders - View my orders (Customer)
  app.get('/api/v1/order/myOrders', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;

      const orders = await db.select(
        'o.*',
        't.truckName',
        't.truckLogo'
      )
        .from({ o: 'FoodTruck.Orders' })
        .where('o.userId', user.userId)
        .innerJoin('FoodTruck.Trucks as t', 'o.truckId', 't.truckId')
        .orderBy('o.createdAt', 'desc');

      return res.status(200).json({ orders });
    } catch (error) {
      console.error('Error fetching orders:', error.message);
      return res.status(500).json({ error: 'Failed to fetch orders' });
    }
  });

  // GET /api/v1/order/details/:orderId - View order details (Customer)
  app.get('/api/v1/order/details/:orderId', requireRole('customer'), async (req, res) => {
    try {
      const user = req.user;
      const { orderId } = req.params;

      const order = await db.select(
        'o.*',
        't.truckName',
        't.truckLogo'
      )
        .from({ o: 'FoodTruck.Orders' })
        .where({ 'o.orderId': parseInt(orderId), 'o.userId': user.userId })
        .innerJoin('FoodTruck.Trucks as t', 'o.truckId', 't.truckId')
        .first();

      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      const orderItems = await db.select(
        'oi.*',
        'm.name',
        'm.description',
        'm.category'
      )
        .from({ oi: 'FoodTruck.OrderItems' })
        .where('oi.orderId', parseInt(orderId))
        .innerJoin('FoodTruck.MenuItems as m', 'oi.itemId', 'm.itemId');

      return res.status(200).json({ 
        order,
        orderItems
      });
    } catch (error) {
      console.error('Error fetching order details:', error.message);
      return res.status(500).json({ error: 'Failed to fetch order details' });
    }
  });

  // GET /api/v1/order/truckOwner/:orderId - View order details (Truck Owner)
  app.get('/api/v1/order/truckOwner/:orderId', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { orderId } = req.params;

      const order = await db.select(
        'o.*',
        'u.name as customerName',
        'u.email as customerEmail'
      )
        .from({ o: 'FoodTruck.Orders' })
        .where({ 'o.orderId': parseInt(orderId), 'o.truckId': user.truckId })
        .innerJoin('FoodTruck.Users as u', 'o.userId', 'u.userId')
        .first();

      if (!order) {
        return res.status(404).json({ error: 'Order not found or does not belong to your truck' });
      }

      const orderItems = await db.select(
        'oi.*',
        'm.name',
        'm.description',
        'm.category'
      )
        .from({ oi: 'FoodTruck.OrderItems' })
        .where('oi.orderId', parseInt(orderId))
        .innerJoin('FoodTruck.MenuItems as m', 'oi.itemId', 'm.itemId');

      return res.status(200).json({ 
        order,
        orderItems
      });
    } catch (error) {
      console.error('Error fetching order details:', error.message);
      return res.status(500).json({ error: 'Failed to fetch order details' });
    }
  });

  // GET /api/v1/order/truckOrders - View truck's orders (Truck Owner)
  app.get('/api/v1/order/truckOrders', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;

      if (!user.truckId) {
        return res.status(400).json({ error: 'Truck owner must have a truck' });
      }

      const orders = await db.select(
        'o.*',
        'u.name as customerName',
        'u.email as customerEmail'
      )
        .from({ o: 'FoodTruck.Orders' })
        .where('o.truckId', user.truckId)
        .innerJoin('FoodTruck.Users as u', 'o.userId', 'u.userId')
        .orderBy('o.createdAt', 'desc');

      return res.status(200).json({ 
        truckId: user.truckId,
        truckName: user.truckName,
        orders 
      });
    } catch (error) {
      console.error('Error fetching truck orders:', error.message);
      return res.status(500).json({ error: 'Failed to fetch truck orders' });
    }
  });

  // PUT /api/v1/order/updateStatus/:orderId - Update order status (Truck Owner)
  app.put('/api/v1/order/updateStatus/:orderId', requireRole('truckOwner'), async (req, res) => {
    try {
      const user = req.user;
      const { orderId } = req.params;
      const { orderStatus } = req.body;

      if (!orderStatus) {
        return res.status(400).json({ error: 'orderStatus is required' });
      }

      const validStatuses = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
      if (!validStatuses.includes(orderStatus)) {
        return res.status(400).json({ 
          error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
        });
      }

      const order = await db.select('*')
        .from('FoodTruck.Orders')
        .where({ orderId: parseInt(orderId), truckId: user.truckId })
        .first();

      if (!order) {
        return res.status(404).json({ error: 'Order not found or does not belong to your truck' });
      }

      const updatedOrder = await db('FoodTruck.Orders')
        .where('orderId', parseInt(orderId))
        .update({ orderStatus })
        .returning('*');

      return res.status(200).json({ 
        message: 'Order status updated successfully', 
        order: updatedOrder[0] 
      });
    } catch (error) {
      console.error('Error updating order status:', error.message);
      return res.status(500).json({ error: 'Failed to update order status' });
    }
  });

};

module.exports = { handlePrivateBackendApi };
