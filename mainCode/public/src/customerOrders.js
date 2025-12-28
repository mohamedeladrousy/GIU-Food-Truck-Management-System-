$(document).ready(function(){
    loadOrders();
    updateCartBadge();
});

function loadOrders() {
    $.ajax({
        type: "GET",
        url: '/api/v1/order/myOrders',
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
                You haven't placed any orders yet. <a href="/customer/browse-trucks">Browse food trucks</a> to get started!
            </div>
        `);
        return;
    }

    let html = '<div class="table-responsive"><table class="table table-striped table-bordered">';
    html += '<thead><tr><th>Order ID</th><th>Truck</th><th>Total Price</th><th>Status</th><th>Order Date</th><th>Actions</th></tr></thead><tbody>';

    orders.forEach(order => {
        const statusClass = getStatusClass(order.orderStatus);
        const statusBadge = `<span class="label ${statusClass}">${order.orderStatus.toUpperCase()}</span>`;
        const orderDate = new Date(order.createdAt).toLocaleString();
        
        html += `
            <tr>
                <td><strong>#${order.orderId}</strong></td>
                <td>
                    ${order.truckName}
                </td>
                <td><strong>$${parseFloat(order.totalPrice).toFixed(2)}</strong></td>
                <td>${statusBadge}</td>
                <td>${orderDate}</td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="viewOrderDetails(${order.orderId})">
                        <span class="glyphicon glyphicon-eye-open"></span> View Details
                    </button>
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
        url: `/api/v1/order/details/${orderId}`,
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
    const pickupTime = order.scheduledPickupTime ? new Date(order.scheduledPickupTime).toLocaleString() : 'ASAP';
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
                <h4>Truck Information</h4>
                <p><strong>Truck:</strong> ${order.truckName}</p>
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

function updateCartBadge() {
    $.ajax({
        type: "GET",
        url: '/api/v1/cart/view',
        success: function(response) {
            $('#cartBadge').text(response.itemCount || 0);
        },
        error: function() {
            $('#cartBadge').text(0);
        }
    });
}
