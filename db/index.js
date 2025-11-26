const mongoose = require('mongoose');


mongoose
  .connect(`mongodb://localhost:27017/${process.env.DEVELOPER_DB}`)
  .then(() => {
    console.log('DB is connected');
  })
  .catch(e => {
    console.log(e);
  });

module.exports = mongoose;
