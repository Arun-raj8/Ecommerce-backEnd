const express = require('express');
const cors = require('cors');
const app = express();
require('dotenv').config('./.env');
require('./db');

// middleware
app.use(express.json());
app.use(cors());

//routes

const userRoute = require('./routes/user-routes');
app.use(userRoute);

const imageRoute = require('./routes/image-routes');
app.use(imageRoute);

const productRoute = require('./routes/product-routes');
app.use(productRoute);

const cartRoute = require('./routes/cart-routes');
app.use(cartRoute);

const orderRoute = require('./routes/order-routes');
app.use(orderRoute);

const wishlistRoute = require('./routes/wishlist-routes');
app.use(wishlistRoute);

app.listen(8000, () => {
  console.log('App is running');
});
