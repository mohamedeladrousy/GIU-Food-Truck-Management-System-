$(document).ready(function(){
    loadOrders();
});

function loadOrders() {
    $.ajax({
        type: "GET",
        url: '/api/v1/order/truckOrders',
        success: function(response) {
            displayOrders(response.orders);
        },
        error: function(error) {
            $('#ordersContainer').html(`
                <div class="alert alert-danger">
                    Error loading orders: ${error.responseJSON?.error || error.responseText}
                </div>
            `);
        }
    });
}

function displayOrders(orders) {
    if(!orders || orders.length === 0) {
        $('#ordersContainer').html(`
            <div class="alert alert-info">
                No orders found yet.
            </div>
        `);
        return;
    }

    let html = '<div class="table-responsive"><table class="table table-striped table-bordered">';
    html += '<thead><tr><th>Order ID</th><th>Customer</th><th>Total Price</th><th>Status</th><th>Order Date</th><th>Actions</th></tr></thead><tbody>';

    orders.forEach(order => {
        const statusClass = getStatusClass(order.orderStatus);
        const statusBadge = `<span class="label ${statusClass}">${order.orderStatus.toUpperCase()}</span>`;
        const orderDate = new Date(order.createdAt).toLocaleString();
        
        html += `
            <tr>
                <td><strong>#${order.orderId}</strong></td>
                <td>${order.customerName}<br><small>${order.customerEmail}</small></td>
                <td><strong>$${parseFloat(order.totalPrice).toFixed(2)}</strong></td>
                <td>${statusBadge}</td>
                <td>${orderDate}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewOrderDetails(${order.orderId})">
                        <span class="glyphicon glyphicon-eye-open"></span> View
                    </button>
                    <div class="btn-group">
                        <button type="button" class="btn btn-sm btn-primary dropdown-toggle" data-toggle="dropdown">
                            Update Status <span class="caret"></span>
                        </button>
                        <ul class="dropdown-menu">
                            <li><a href="#" onclick="updateOrderStatus(${order.orderId}, 'pending')">Pending</a></li>
                            <li><a href="#" onclick="updateOrderStatus(${order.orderId}, 'preparing')">Preparing</a></li>
                            <li><a href="#" onclick="updateOrderStatus(${order.orderId}, 'ready')">Ready</a></li>
                            <li><a href="#" onclick="updateOrderStatus(${order.orderId}, 'completed')">Completed</a></li>
                            <li class="divider"></li>
                            <li><a href="#" onclick="updateOrderStatus(${order.orderId}, 'cancelled')">Cancelled</a></li>
                        </ul>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    $('#ordersContainer').html(html);
}

function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'label-warning';
        case 'preparing': return 'label-info';
        case 'ready': return 'label-primary';
        case 'completed': return 'label-success';
        case 'cancelled': return 'label-danger';
        default: return 'label-default';
    }
}

function viewOrderDetails(orderId) {
    $.ajax({
        type: "GET",
        url: `/api/v1/order/truckOwner/${orderId}`,
        success: function(response) {
            displayOrderDetails(response.order, response.orderItems);
            $('#orderDetailsModal').modal('show');
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}

function displayOrderDetails(order, orderItems) {
    const statusClass = getStatusClass(order.orderStatus);
    const orderDate = new Date(order.createdAt).toLocaleString();
    const pickupTime = order.scheduledPickupTime ? new Date(order.scheduledPickupTime).toLocaleString() : 'Not specified';
    const earliestPickup = new Date(order.estimatedEarliestPickup).toLocaleString();

    let html = `
        <div class="row">
            <div class="col-md-6">
                <h4>Order #${order.orderId}</h4>
                <p><strong>Status:</strong> <span class="label ${statusClass}">${order.orderStatus.toUpperCase()}</span></p>
                <p><strong>Order Date:</strong> ${orderDate}</p>
                <p><strong>Scheduled Pickup:</strong> ${pickupTime}</p>
                <p><strong>Earliest Pickup:</strong> ${earliestPickup}</p>
            </div>
            <div class="col-md-6">
                <h4>Customer Information</h4>
                <p><strong>Name:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
            </div>
        </div>
        <hr>
        <h4>Order Items</h4>
        <table class="table table-bordered">
            <thead>
                <tr><th>Item</th><th>Category</th><th>Quantity</th><th>Price</th><th>Subtotal</th></tr>
            </thead>
            <tbody>
    `;

    orderItems.forEach(item => {
        const subtotal = parseFloat(item.price) * item.quantity;
        html += `
            <tr>
                <td>${item.name}</td>
                <td>${item.category}</td>
                <td>${item.quantity}</td>
                <td>$${parseFloat(item.price).toFixed(2)}</td>
                <td>$${subtotal.toFixed(2)}</td>
            </tr>
        `;
    });

    html += `
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="4" class="text-right"><strong>Total:</strong></td>
                    <td><strong>$${parseFloat(order.totalPrice).toFixed(2)}</strong></td>
                </tr>
            </tfoot>
        </table>
    `;

    $('#orderDetailsContent').html(html);
}

function updateOrderStatus(orderId, newStatus) {
    if(!confirm(`Update order status to "${newStatus}"?`)) {
        return false;
    }

    $.ajax({
        type: "PUT",
        url: `/api/v1/order/updateStatus/${orderId}`,
        contentType: 'application/json',
        data: JSON.stringify({ orderStatus: newStatus }),
        success: function(response) {
            alert("Order status updated successfully!");
            loadOrders();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });

    return false;
}
