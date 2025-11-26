const express = require('express');
const Product = require('../db/models/product-schema');
const checkToken = require('../middleware/check-token');
const router = express.Router();

router.get('/product', checkToken, async (req, res) => {
  try {
    const {
      title,
      sortby = 'title',
      sortorder = 'asc',
      minprice,
      maxprice,
      mainCategory,
      subCategory,
      page = 1,
      limit = 8,
    } = req.query;

    const query = {};

    if (title) query.title = { $regex: title, $options: 'i' };
    if (mainCategory) query.mainCategory = mainCategory;
    if (subCategory) query.subCategory = { $in: subCategory };

    if (minprice && maxprice) query.price = { $gte: minprice, $lte: maxprice };
    else if (minprice) query.price = { $gte: minprice };
    else if (maxprice) query.price = { $lte: maxprice };

    const products = await Product.find(query)
      .sort({ [sortby]: sortorder })
      .limit(limit)
      .skip((page - 1) * limit);

    const response = products.map(p => ({
      ...p.toObject(),
      canBuy: p.user.toString() !== req.check,
    }));

    res.status(200).json(response);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/product/:main/:sub', checkToken, async (req, res) => {
  try {
    const { main, sub } = req.params;
    const {
      title,
      sortby = 'title',
      sortorder = 'asc',
      minprice,
      maxprice,
      page = 1,
      limit = 8,
    } = req.query;
    const query = {
      mainCategory: main,
      subCategory: sub,
    };

    if (title) query.title = { $regex: title, $options: 'i' };
    if (minprice && maxprice) query.price = { $gte: minprice, $lte: maxprice };
    else if (minprice) query.price = { $gte: minprice };
    else if (maxprice) query.price = { $lte: maxprice };

    const products = await Product.find(query)
      .sort({ [sortby]: sortorder })
      .limit(limit)
      .skip((page - 1) * limit);

    if (!products)
      return res.status(404).json({ message: 'Product not found' });

    const decorated = products.map(p => ({
      ...p.toObject(),
      canBuy: p.user.toString() !== req.check,
    }));

    res.status(200).json(decorated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/product/sold', checkToken, async (req, res) => {
  try {
    console.log('req.check:', req.check);
    const products = await Product.find({ user: req.check });
    const response = products.map(p => ({
      ...p.toObject(),
      canBuy: false,
    }));

    res.status(200).json(response);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});
router.get('/product/:id', checkToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    res.status(200).json({
      ...product.toObject(),
      canBuy: product.user.toString() !== req.check,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/product', checkToken, async (req, res) => {
  try {
    const newProduct = await Product.create({
      ...req.body,
      user: req.check,
    });

    res.status(201).json(newProduct);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete('/product/:id', checkToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.user.toString() !== req.check)
      return res.status(403).json({ message: "Sorry! You can't Delete" });

    const response = await Product.findByIdAndDelete(req.params.id);
    res.status(200).json(response);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch('/product/:id', checkToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.user.toString() !== req.check)
      return res.status(403).json({ message: "Sorry! You can't Edit" });

    await Product.findByIdAndUpdate(req.params.id, req.body);

    res.status(200).json({ message: 'Update success!' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch('/product/:id/stock', checkToken, async (req, res) => {
  try {
    const { stock, action } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (action === 'decrease') {
      product.stock = Math.max(product.stock - stock, 0);
    } else if (action === 'increase') {
      product.stock += stock;
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }

    await product.save();

    res.status(200).json({
      message: 'Stock updated',
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/landing-new-arrivals', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).limit(5);

    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
