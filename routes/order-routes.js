const express = require('express');
const router = express.Router();
const Order = require('../db/models/order-schema');
const Product = require('../db/models/product-schema');
const Cart = require('../db/models/cart-schema');
const User = require('../db/models/user-schema');
const checkToken = require('../middleware/check-token');

router.post('/order', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);
    const user = await User.findById(userId);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    const qty = quantity && quantity > 0 ? quantity : 1;
    const total = product.price * qty;

    const newOrder = await Order.create({
      buyer: userId,
      items: [
        {
          product: product._id,
          quantity: qty,
          priceAtPurchase: product.price,
        },
      ],
      totalAmount: total,
      shippingAddress: {
        fullName: `${user.firstName} ${user.lastName}`,
        houseName: user.address?.[0]?.houseName,
        city: user.address?.[0]?.city,
        pincode: user.address?.[0]?.pincode,
        phoneNumber: user.phoneNumber,
      },
    });

    return res
      .status(201)
      .json({ message: 'Order placed successfully', order: newOrder });
  } catch (e) {
    console.error('Error creating order:', e);
    res.status(500).json({ message: e.message });
  }
});

router.post('/order/from-cart', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const cart = await Cart.findOne({ user: userId }).populate('item.product');

    if (!cart || cart.item.length === 0)
      return res.status(400).json({ message: 'Cart is empty' });

    const orderItems = cart.item.map(i => ({
      product: i.product._id,
      quantity: i.quantity,
      priceAtPurchase: i.product.price,
    }));

    const totalAmount = orderItems.reduce(
      (sum, i) => sum + i.priceAtPurchase * i.quantity,
      0
    );

    const newOrder = await Order.create({
      buyer: userId,
      items: orderItems,
      totalAmount,
    });

    await newOrder.save();

    cart.item = [];
    cart.totalAmount = 0;
    await cart.save();

    res.status(201).json({
      message: 'Order placed successfully from cart',
      order: newOrder,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error while creating order from cart' });
  }
});

router.patch('/order/details/:id', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { id } = req.params;
    const { shippingAddress, paymentStatus, status } = req.body;
    console.log(req.body);

    const order = await Order.findOne({ _id: id, buyer: userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (shippingAddress) order.shippingAddress = shippingAddress;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (status) order.status = status;

    await order.save();
    res
      .status(200)
      .json({ message: 'Order details updated successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order details' });
  }
});

router.get('/order', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const orders = await Order.find({ buyer: userId }).populate(
      'items.product'
    );

    if (!orders || orders.length === 0) {
      return res.status(404).json({ message: 'No orders found' });
    }
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
});

router.patch('/order/cancel/:id', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { id } = req.params;

    const order = await Order.findOne({ _id: id, buyer: userId });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.status === 'Cancelled')
      return res.status(400).json({ message: 'Order already cancelled' });

    order.status = 'Cancelled';
    await order.save();

    res.status(200).json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling order' });
  }
});

module.exports = router;
