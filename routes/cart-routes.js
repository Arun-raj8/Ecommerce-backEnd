const Cart = require('../db/models/cart-schema');
const Product = require('../db/models/product-schema');
const checkToken = require('../middleware/check-token');
const express = require('express');
const router = express.Router();

const calculateTotal = async items => {
  let total = 0;
  for (const i of items) {
    const prod = await Product.findById(i.product);
    if (prod) total += prod.price * i.quantity;
  }
  return total;
};
router.get('/cart', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const cart = await Cart.findOne({ user: userId }).populate('item.product');

    if (!cart) {
      return res.status(200).json({ items: [], totalAmount: 0 });
    }
    res.status(200).json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/cart/add/:productId', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId } = req.params;

    if (!productId)
      return res.status(400).json({ message: 'Product ID required' });

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const existingItem = cart.item.find(
      entry => entry.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.item.push({ product: productId, quantity: 1 });
    }

    cart.totalAmount = await calculateTotal(cart.item);
    const updatedCart = await cart.save();

    res.status(200).json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/cart/decrement/:productId', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    const item = cart.item.find(
      entry => entry.product.toString() === productId
    );
    if (!item) return res.status(404).json({ message: 'Product not in cart' });

    item.quantity -= 1;

    if (item.quantity <= 0) {
      cart.item = cart.item.filter(
        entry => entry.product.toString() !== productId
      );
    }

    cart.totalAmount = await calculateTotal(cart.item);
    const updatedCart = await cart.save();

    res
      .status(200)
      .json({ message: 'Quantity decremented', cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/cart/remove/:productId', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId } = req.params;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.item = cart.item.filter(
      entry => entry.product.toString() !== productId
    );
    cart.totalAmount = await calculateTotal(cart.item);

    const updatedCart = await cart.save();
    res.status(200).json({ message: 'Product removed', cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.patch('/cart/empty', checkToken, async (req, res) => {
  try {
    const userId = req.check;

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });

    cart.item = [];
    cart.totalAmount = 0;

    const updatedCart = await cart.save();
    res.status(200).json({ message: 'Cart emptied', cart: updatedCart });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
