const { Schema, model } = require('mongoose');

const orderSchema = Schema({
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'users',
    required: true,
  },
  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'products' },
      quantity: { type: Number, default: 1 },
      priceAtPurchase: { type: Number },
    },
  ],
  totalAmount: { type: Number, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Cancelled', 'Order placed'],
    default: 'Pending',
  },
  shippingAddress: {
    fullName: { type: String },
    houseName: { type: String },
    city: { type: String },
    pincode: { type: String },
    phoneNumber: { type: String },
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded'],
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Order = model('orders', orderSchema);
module.exports = Order;
