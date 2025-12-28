$(document).ready(function(){
    loadTruckInfo();

    $("#updateStatusBtn").click(function() {
        updateTruckStatus();
    });
});

function loadTruckInfo() {
    $.ajax({
        type: "GET",
        url: '/api/v1/trucks/myTruck',
        success: function(response) {
            displayTruckInfo(response.truck);
        },
        error: function(error) {
            $('#truckInfo').html(`
                <div class="alert alert-danger">
                    Error loading truck info: ${error.responseJSON?.error || error.responseText}
                </div>
            `);
        }
    });
}

function displayTruckInfo(truck) {
    const statusBadge = truck.orderStatus === 'available' 
        ? '<span class="label label-success">Available</span>' 
        : truck.orderStatus === 'busy'
        ? '<span class="label label-warning">Busy</span>'
        : '<span class="label label-danger">Unavailable</span>';
    
    let html = `
        <table class="table">
            <tr>
                <td><strong>Truck Name:</strong></td>
                <td>${truck.truckName}</td>
            </tr>
            <tr>
                <td><strong>Truck ID:</strong></td>
                <td>#${truck.truckId}</td>
            </tr>
            <tr>
                <td><strong>Current Status:</strong></td>
                <td>${statusBadge}</td>
            </tr>
            <tr>
                <td><strong>Created:</strong></td>
                <td>${new Date(truck.createdAt).toLocaleString()}</td>
            </tr>
        </table>
    `;
    
    $('#truckInfo').html(html);
    $('#orderStatus').val(truck.orderStatus);
}

function updateTruckStatus() {
    const orderStatus = $('#orderStatus').val();

    $.ajax({
        type: "PUT",
        url: '/api/v1/trucks/updateOrderStatus',
        contentType: 'application/json',
        data: JSON.stringify({ orderStatus: orderStatus }),
        success: function(response) {
            alert("Truck status updated successfully!");
            loadTruckInfo();
        },
        error: function(error) {
            alert(`Error: ${error.responseJSON?.error || error.responseText}`);
        }
    });
}
