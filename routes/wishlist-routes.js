const express = require('express');
const checkToken = require('../middleware/check-token');
const Product = require('../db/models/product-schema');
const Wishlist = require('../db/models/wishlist-schema');
const router = express.Router();


router.get('/wishlist', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const wishlist = await Wishlist.findOne({ user: userId }).populate('items.product');

    if (!wishlist) {
      return res.status(200).json({ items: [] });
    }

    res.status(200).json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.patch('/wishlist/add/:productId', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId } = req.params;

    if (!productId) return res.status(400).json({ message: 'Product ID required' });

    let wishlist = await Wishlist.findOne({ user: userId });

    if (!wishlist) {
      wishlist = new Wishlist({ user: userId, items: [] });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const alreadyExists = wishlist.items.find(
      entry => entry.product.toString() === productId
    );

    if (alreadyExists) {
      return res.status(200).json({ message: 'Already in wishlist', wishlist });
    }

    wishlist.items.push({ product: productId });
    const updatedWishlist = await wishlist.save();

    res.status(200).json({ message: 'Added to wishlist', wishlist: updatedWishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.patch('/wishlist/remove/:productId', checkToken, async (req, res) => {
  try {
    const userId = req.check;
    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ message: 'Wishlist not found' });

    wishlist.items = wishlist.items.filter(
      entry => entry.product.toString() !== productId
    );

    const updatedWishlist = await wishlist.save();
    res.status(200).json({ message: 'Product removed', wishlist: updatedWishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


router.patch('/wishlist/empty', checkToken, async (req, res) => {
  try {
    const userId = req.check;

    const wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) return res.status(404).json({ message: 'Wishlist not found' });

    wishlist.items = [];
    const updatedWishlist = await wishlist.save();

    res.status(200).json({ message: 'Wishlist emptied', wishlist: updatedWishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
