$(document).ready(function(){
    loadCart();

    $("#placeOrderBtn").click(function() {
        placeOrder();
    });
});

function loadCart() {
    $.ajax({
        type: "GET",
        url: '/api/v1/cart/view',
        success: function(response) {
            displayCart(response.cartItems, response.totalPrice, response.itemCount);
            updateCartBadge(response.itemCount);
        },
        error: function(error) {
            $('#cartItemsContainer').html(`
                <div class="alert alert-danger">
                    Error loading cart: ${error.responseJSON?.error || error.responseText}
                </div>
            `);
        }
    });
}

function displayCart(cartItems, totalPrice, itemCount) {
    if(!cartItems || cartItems.length === 0) {
        $('#cartItemsContainer').html(`
            <div class="alert alert-info">
                Your cart is empty. <a href="/customer/browse-trucks">Browse food trucks</a> to add items.
            </div>
        `);
        $('#orderSummary').html(`
            <p class="text-muted">No items in cart</p>
        `);
        return;
    }

    let html = '<div class="table-responsive"><table class="table table-bordered">';
    html += '<thead><tr><th>Item</th><th>Truck</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th>Actions</th></tr></thead><tbody>';

    cartItems.forEach(item => {
        const subtotal = parseFloat(item.price) * item.quantity;
        html += `
            <tr>
                <td>
                    <strong>${item.name}</strong><br>
                    <small class="text-muted">${item.category}</small>
                </td>
                <td>${item.truckName}</td>
                <td>$${parseFloat(item.price).toFixed(2)}</td>
                <td>
                    <div class="input-group" style="width: 120px;">
                        <input type="number" class="form-control" id="qty_${item.cartId}" value="${item.quantity}" min="1">
                        <span class="input-group-btn">
                            <button class="btn btn-primary" onclick="updateQuantity(${item.cartId})">
                                <span class="glyphicon glyphicon-refresh"></span>
                            </button>
                        </span>
                    </div>
                </td>
                <td><strong>$${subtotal.toFixed(2)}</strong></td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="removeFromCart(${item.cartId}, '${item.name}')">
                        <span class="glyphicon glyphicon-trash"></span> Remove
                    </button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    $('#cartItemsContainer').html(html);

    displayOrderSummary(totalPrice, itemCount);
}

function displayOrderSummary(totalPrice, itemCount) {
    let html = `
        <table class="table">
            <tr>
                <td>Items:</td>
                <td class="text-right">${itemCount}</td>
            </tr>
            <tr>
                <td><strong>Total:</strong></td>
                <td class="text-right"><strong>$${parseFloat(totalPrice).toFixed(2)}</strong></td>
            </tr>
        </table>
        <button class="btn btn-success btn-block btn-lg" data-toggle="modal" data-target="#checkoutModal">
            <span class="glyphicon glyphicon-shopping-cart"></span> Proceed to Checkout
        </button>
        <a href="/customer/browse-trucks" class="btn btn-default btn-block">
            Continue Shopping
        </a>
    `;
    $('#orderSummary').html(html);
}

function updateQuantity(cartId) {
    const quantity = parseInt($(`#qty_${cartId}`).val());
    
    if(!quantity || quantity < 1) {
        alert("Please enter a valid quantity");
        return;
    }

    $.ajax({
        type: "PUT",
        url: `/api/v1/cart/edit/${cartId}`,
        contentType: 'application/json',
        data: JSON.stringify({ quantity: quantity }),
        success: function(response) {
            alert("Quantity updated successfully!");
            loadCart();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}

function removeFromCart(cartId, itemName) {
    if(!confirm(`Remove "${itemName}" from cart?`)) {
        return;
    }

    $.ajax({
        type: "DELETE",
        url: `/api/v1/cart/delete/${cartId}`,
        success: function(response) {
            alert("Item removed from cart!");
            loadCart();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}

function placeOrder() {
    const scheduledPickupTime = $('#scheduledPickupTime').val();
    
    const data = scheduledPickupTime ? { scheduledPickupTime: new Date(scheduledPickupTime).toISOString() } : {};

    $.ajax({
        type: "POST",
        url: '/api/v1/order/new',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: function(response) {
            alert("Order placed successfully! Order ID: #" + response.order.orderId);
            $('#checkoutModal').modal('hide');
            window.location.href = '/customer/orders';
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}

function updateCartBadge(count) {
    $('#cartBadge').text(count || 0);
}
