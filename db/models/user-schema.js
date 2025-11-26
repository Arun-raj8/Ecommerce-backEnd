const { Schema, model } = require('mongoose');

const adressSchema = Schema({
  houseName: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
});

const userSchema = Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, trim: true, required: true },
  address: [adressSchema],
  phoneNumber: { type: String, required: true, trim: true },
  password: { type: String, required: true, trim: true },
});

const User = model('users', userSchema);

module.exports = User;
