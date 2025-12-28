let currentTruckId = null;
let allMenuItems = [];
let currentCategory = 'all';

$(document).ready(function(){
    const pathParts = window.location.pathname.split('/');
    currentTruckId = pathParts[pathParts.length - 1];
    
    loadTruckMenu();
    updateCartBadge();
});

function loadTruckMenu() {
    $.ajax({
        type: "GET",
        url: `/api/v1/menuItem/truck/${currentTruckId}`,
        success: function(response) {
            displayTruckInfo(response.truck);
            allMenuItems = response.menuItems;
            displayCategories(response.menuItems);
            displayMenuItems(response.menuItems);
        },
        error: function(error) {
            $('#menuItemsContainer').html(`
                <div class="alert alert-danger">
                    Error loading menu: ${error.responseJSON?.error || error.responseText}
                </div>
            `);
        }
    });
}

function displayTruckInfo(truck) {
    const statusBadge = truck.orderStatus === 'available' 
        ? '<span class="label label-success">Open for Orders</span>' 
        : '<span class="label label-danger">Currently Closed</span>';
    
    let html = `
        <div class="panel panel-primary">
            <div class="panel-body">
                <div class="row">
                    <div class="col-md-8">
                        <h2>${truck.truckName} ${statusBadge}</h2>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    $('#truckInfo').html(html);
}

function displayCategories(menuItems) {
    const categories = [...new Set(menuItems.map(item => item.category))];
    
    let html = `
        <div class="list-group">
            <a href="#" class="list-group-item ${currentCategory === 'all' ? 'active' : ''}" onclick="filterByCategory('all'); return false;">
                All Items
            </a>
    `;
    
    categories.forEach(category => {
        html += `
            <a href="#" class="list-group-item ${currentCategory === category ? 'active' : ''}" onclick="filterByCategory('${category}'); return false;">
                ${category}
            </a>
        `;
    });
    
    html += '</div>';
    $('#categoriesFilter').html(html);
}

function filterByCategory(category) {
    currentCategory = category;
    
    if(category === 'all') {
        displayMenuItems(allMenuItems);
    } else {
        const filtered = allMenuItems.filter(item => item.category === category);
        displayMenuItems(filtered);
    }
    
    displayCategories(allMenuItems);
}

function displayMenuItems(menuItems) {
    if(!menuItems || menuItems.length === 0) {
        $('#menuItemsContainer').html(`
            <div class="alert alert-info">
                No menu items available in this category.
            </div>
        `);
        return;
    }

    let html = '<div class="row">';
    
    menuItems.forEach(item => {
        html += `
            <div class="col-md-6" style="margin-bottom: 20px;">
                <div class="panel panel-default">
                    <div class="panel-body">
                        <h4>${item.name} <span class="pull-right text-success">$${parseFloat(item.price).toFixed(2)}</span></h4>
                        <p class="text-muted"><small>${item.category}</small></p>
                        ${item.description ? `<p>${item.description}</p>` : ''}
                        <div class="form-inline">
                            <div class="form-group">
                                <label>Quantity:</label>
                                <input type="number" class="form-control" id="qty_${item.itemId}" value="1" min="1" style="width: 80px;">
                            </div>
                            <button class="btn btn-primary" onclick="addToCart(${item.itemId})">
                                <span class="glyphicon glyphicon-shopping-cart"></span> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    $('#menuItemsContainer').html(html);
}

function addToCart(itemId) {
    const quantity = parseInt($(`#qty_${itemId}`).val());
    
    if(!quantity || quantity < 1) {
        alert("Please enter a valid quantity");
        return;
    }

    const data = {
        itemId: itemId,
        quantity: quantity
    };

    $.ajax({
        type: "POST",
        url: '/api/v1/cart/new',
        contentType: 'application/json',
        data: JSON.stringify(data),
        success: function(response) {
            alert("Item added to cart successfully!");
            $(`#qty_${itemId}`).val(1);
            updateCartBadge();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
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
