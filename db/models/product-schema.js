const { Schema, model } = require('mongoose');

const productSchema = Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: {
      type: String,
      required: true,
      default:
        'http://localhost:8000/images/s811xb4omgxmnbaz-image-not-found.png',
    },
    mainCategory: { type: String, required: true },
    subCategory: { type: String, required: true },
    stock: { type: Number, default: 1 },
    user: { type: Schema.Types.ObjectId, ref: 'users', required: true },
  },
  { timestamps: true }
);
const Product = model('products', productSchema);
module.exports = Product;
