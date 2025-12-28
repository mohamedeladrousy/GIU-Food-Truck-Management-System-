$(document).ready(function(){
    loadTrucks();
    updateCartBadge();
});

function loadTrucks() {
    $.ajax({
        type: "GET",
        url: '/api/v1/trucks/view',
        success: function(response) {
            displayTrucks(response.trucks);
        },
        error: function(error) {
            $('#trucksContainer').html(`
                <div class="col-md-12">
                    <div class="alert alert-danger">
                        Error loading trucks: ${error.responseJSON?.error || error.responseText}
                    </div>
                </div>
            `);
        }
    });
}

function displayTrucks(trucks) {
    if(!trucks || trucks.length === 0) {
        $('#trucksContainer').html(`
            <div class="col-md-12">
                <div class="alert alert-info">
                    No food trucks available at the moment. Please check back later!
                </div>
            </div>
        `);
        return;
    }

    let html = '';
    trucks.forEach(truck => {
        const statusBadge = truck.orderStatus === 'available' 
            ? '<span class="label label-success">Open</span>' 
            : '<span class="label label-danger">Closed</span>';
        
        const menuCount = truck.menuItemCount || 0;
        
        html += `
            <div class="col-md-4 col-sm-6" style="margin-bottom: 20px;">
                <div class="panel panel-default">
                    <div class="panel-body">
                        <div style="text-align: center; margin-bottom: 15px;">
                            ${truck.truckLogo ? `<img src="${truck.truckLogo}" alt="${truck.truckName}" style="max-width: 100%; max-height: 150px;">` : '<div style="height: 150px; background-color: #f5f5f5; display: flex; align-items: center; justify-content: center;"><span class="glyphicon glyphicon-cutlery" style="font-size: 48px; color: #ccc;"></span></div>'}
                        </div>
                        <h4>${truck.truckName}</h4>
                        <p>${statusBadge}</p>
                        <p class="text-muted"><small>${menuCount} menu items</small></p>
                        <a href="/customer/truck-menu/${truck.truckId}" class="btn btn-primary btn-block">
                            <span class="glyphicon glyphicon-list"></span> View Menu
                        </a>
                    </div>
                </div>
            </div>
        `;
    });

    $('#trucksContainer').html(html);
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
