$(document).ready(function(){
    loadMenuItems();

    // Add Menu Item
    $("#saveMenuItem").click(function() {
        const name = $('#itemName').val();
        const description = $('#itemDescription').val();
        const price = $('#itemPrice').val();
        const category = $('#itemCategory').val();
        const status = $('#itemStatus').val();

        if(!name || !price || !category){
            alert("Please fill in all required fields");
            return;
        }

        const data = {
            name,
            description,
            price: parseFloat(price),
            category,
            status
        };

        $.ajax({
            type: "POST",
            url: '/api/v1/menuItem/new',
            contentType: 'application/json',
            data: JSON.stringify(data),
            success: function(response) {
                alert("Menu item added successfully!");
                $('#addMenuItemModal').modal('hide');
                $('#addMenuItemForm')[0].reset();
                loadMenuItems();
            },
            error: function(error) {
                alert(`Error: ${error.responseJSON?.error || error.responseText}`);
            }
        });
    });

    // Update Menu Item
    $("#updateMenuItem").click(function() {
        const itemId = $('#editItemId').val();
        const name = $('#editItemName').val();
        const description = $('#editItemDescription').val();
        const price = $('#editItemPrice').val();
        const category = $('#editItemCategory').val();
        const status = $('#editItemStatus').val();

        if(!name || !price || !category){
            alert("Please fill in all required fields");
            return;
        }

        const data = {
            name,
            description,
            price: parseFloat(price),
            category,
            status
        };

        $.ajax({
            type: "PUT",
            url: `/api/v1/menuItem/edit/${itemId}`,
            contentType: 'application/json',
            data: JSON.stringify(data),
            success: function(response) {
                alert("Menu item updated successfully!");
                $('#editMenuItemModal').modal('hide');
                loadMenuItems();
            },
            error: function(error) {
                alert(`Error: ${error.responseJSON?.error || error.responseText}`);
            }
        });
    });
});

function loadMenuItems() {
    $.ajax({
        type: "GET",
        url: '/api/v1/menuItem/view',
        success: function(response) {
            displayMenuItems(response.menuItems);
        },
        error: function(error) {
            $('#menuItemsContainer').html(`
                <div class="alert alert-danger">
                    Error loading menu items: ${error.responseJSON?.error || error.responseText}
                </div>
            `);
        }
    });
}

function displayMenuItems(menuItems) {
    if(!menuItems || menuItems.length === 0) {
        $('#menuItemsContainer').html(`
            <div class="alert alert-info">
                No menu items found. Click "Add New Menu Item" to create your first item.
            </div>
        `);
        return;
    }

    let html = '<div class="table-responsive"><table class="table table-striped table-bordered">';
    html += '<thead><tr><th>Name</th><th>Description</th><th>Price</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>';

    menuItems.forEach(item => {
        const statusBadge = item.status === 'available' 
            ? '<span class="label label-success">Available</span>' 
            : '<span class="label label-danger">Unavailable</span>';
        
        html += `
            <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.description || 'N/A'}</td>
                <td>$${parseFloat(item.price).toFixed(2)}</td>
                <td>${item.category}</td>
                <td>${statusBadge}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="editMenuItem(${item.itemId})">
                        <span class="glyphicon glyphicon-edit"></span> Edit
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteMenuItem(${item.itemId}, '${item.name}')">
                        <span class="glyphicon glyphicon-trash"></span> Delete
                    </button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table></div>';
    $('#menuItemsContainer').html(html);
}

function editMenuItem(itemId) {
    $.ajax({
        type: "GET",
        url: `/api/v1/menuItem/view/${itemId}`,
        success: function(response) {
            const item = response.menuItem;
            $('#editItemId').val(item.itemId);
            $('#editItemName').val(item.name);
            $('#editItemDescription').val(item.description);
            $('#editItemPrice').val(item.price);
            $('#editItemCategory').val(item.category);
            $('#editItemStatus').val(item.status);
            $('#editMenuItemModal').modal('show');
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}

function deleteMenuItem(itemId, itemName) {
    if(!confirm(`Are you sure you want to delete "${itemName}"?`)) {
        return;
    }

    $.ajax({
        type: "DELETE",
        url: `/api/v1/menuItem/delete/${itemId}`,
        success: function(response) {
            alert("Menu item deleted successfully!");
            loadMenuItems();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}
