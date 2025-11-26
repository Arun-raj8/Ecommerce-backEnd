const { Schema, model } = require('mongoose');

const cartSchema = Schema({
  user: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  item: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'products' },
      quantity: { type: Number, default: 1 },
    },
  ],
  totalAmount: { type: Number, default: 0 },
});

const Cart = model('carts', cartSchema);

module.exports = Cart;
