const express = require('express');
const User = require('../db/models/user-schema');
const Cart = require('../db/models/cart-schema');
const Wishlist = require('../db/models/wishlist-schema');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const checkToken = require('../middleware/check-token');
const router = express.Router();

router.post('/users/sign-up', async (req, res) => {
  try {
    const { email, password, confirmPassword } = req.body;
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'Email already Exist' });
    }
    if (password != confirmPassword) {
      return res.status(400).json({ message: "Password doesn't match" });
    }
    const hashPassword = await bcrypt.hash(password, 2);
    const Response = await User.create({ ...req.body, password: hashPassword });
    await Cart.create({
      user: Response._id,
      item: [],
      totalAmount: 0,
    });
    await Wishlist.create({ user: user._id, items: [] });

    return res.status(201).json({ message: 'Sign up completed' });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

router.get('/user', checkToken, async (req, res) => {
  try {
    const user = await User.findById(req.check);

    return res.status(200).json(user);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

router.post('/users/log-in', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ message: 'Email or Password is incorrect' });
    }

    const isMatching = await bcrypt.compare(password, user.password);
    if (!isMatching) {
      return res
        .status(400)
        .json({ message: 'Email or Password is incorrect' });
    }

    const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, {
      expiresIn: '7d',
    });
    return res.status(200).json({ message: 'Loggin succesful', token });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

router.post('/users/forget', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Email not Found' });
    }

    const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY_RESET, {
      expiresIn: '1h',
    });
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'sellspot8@gmail.com',
        pass: 'gezq rhao lmym egty',
      },
    });
    const resetLink = `http://localhost:5173/reset/${token}`;
    let mailOptions = {
      from: 'sellspot8@gmail.com',
      to: email,
      subject: 'Reset Password',
      text: `hi,
      Please reset your password with link:${resetLink}`,
    };

    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        throw error;
      }
      res.status(200).json({ message: 'mail has been sent', token });
    });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

router.post('/users/reset', async (req, res) => {
  try {
    const { email, password, confirmPassword, token } = req.body;
    const decoded = jwt.verify(token, process.env.SECRET_KEY_RESET);
    const user = await User.findOne({ email });

    if (user._id != decoded.id) {
      return res.status(400).json({ message: 'Invalid token' });
    }
    if (password != confirmPassword) {
      return res.status(400).json({ message: 'password doesnt match' });
    }
    const hashPassword = await bcrypt.hash(password, 2);
    await User.findByIdAndUpdate(user._id, { password: hashPassword });
    res.status(200).json({ message: 'password changed' });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});

router.patch('/users/:id/address', async (req, res) => {
  try {
    const { id } = req.params;
    const { body } = req;
    const user = await User.findById(id);
    user.address.push(body);
    await user.save();
    return res.status(200).json({ message: 'successful' });
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
});
module.exports = router;
