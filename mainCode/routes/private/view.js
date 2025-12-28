const db = require('../../connectors/db');
const { getSessionToken , getUser } = require('../../utils/session');
const axios = require('axios');
require('dotenv').config();
const PORT = process.env.PORT || 3001;

function handlePrivateFrontEndView(app) {

    app.get('/dashboard' , async (req , res) => {
        
        const user = await getUser(req);
        if(user.role == "truckOwner"){
            return res.render('truckOwnerHomePage' , {name : user.name});
        }
        // role of customer
        return res.render('customerHomepage' , {name : user.name});
    });

    // Truck Owner Routes
    app.get('/truck-owner/menu' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "truckOwner"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('truckOwnerMenu');
    });

    app.get('/truck-owner/orders' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "truckOwner"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('truckOwnerOrders');
    });

    app.get('/truck-owner/truck-settings' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "truckOwner"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('truckOwnerSettings');
    });

    // Customer Routes
    app.get('/customer/browse-trucks' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "customer"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('customerBrowseTrucks');
    });

    app.get('/customer/truck-menu/:truckId' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "customer"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('customerTruckMenu');
    });

    app.get('/customer/cart' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "customer"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('customerCart');
    });

    app.get('/customer/orders' , async (req , res) => {
        const user = await getUser(req);
        if(user.role !== "customer"){
            return res.status(403).redirect('/dashboard');
        }
        return res.render('customerOrders');
    });

    app.get('/testingAxios' , async (req , res) => {

        try {
            const result = await axios.get(`http://localhost:${PORT}/test`);
            return res.status(200).send(result.data);
        } catch (error) {
            console.log("error message",error.message);
            return res.status(400).send(error.message);
        }
      
    });  
}  
  
module.exports = {handlePrivateFrontEndView};