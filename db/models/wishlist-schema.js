const { Schema, model } = require('mongoose');

const wishlistSchema = Schema({
  user: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: 'products', required: true },
    },
  ],
});

const Wishlist = model('wishlists', wishlistSchema);

module.exports = Wishlist;
