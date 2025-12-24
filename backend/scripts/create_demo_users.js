const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../src/models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dailydash';

async function upsertUsers() {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to MongoDB');

  const adminEmail = 'admin@dailydash.com';
  const userEmail = 'user@dailydash.com';

  // Admin
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: 'DailyDash Admin',
      email: adminEmail,
      phone: '9999999999',
      password: 'admin123',
      role: 'admin',
    });
    console.log('Created admin:', adminEmail, '/ admin123');
  } else {
    admin.role = 'admin';
    // If password not set to expected (we can't easily compare hashed), reset it to admin123
    admin.password = 'admin123';
    await admin.save();
    console.log('Updated existing user to admin and reset password:', adminEmail, '/ admin123');
  }

  // Regular user
  let user = await User.findOne({ email: userEmail });
  if (!user) {
    user = await User.create({
      name: 'Demo User',
      email: userEmail,
      phone: '8888888888',
      password: 'user123',
      role: 'user',
    });
    console.log('Created user:', userEmail, '/ user123');
  } else {
    user.role = 'user';
    user.password = 'user123';
    await user.save();
    console.log('Updated existing user and reset password:', userEmail, '/ user123');
  }

  await mongoose.disconnect();
  console.log('Done');
}

upsertUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});