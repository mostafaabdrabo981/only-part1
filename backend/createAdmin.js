const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');

(async function() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/onlypart';
    await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB:', uri);

    const adminEmail = 'admin@onlypart.com';
    const existing = await User.findOne({ email: adminEmail });
    if (existing) {
      console.log(`Admin user already exists: ${existing.email}`);
      process.exit(0);
    }

    const admin = new User({
      name: 'مدير النظام',
      email: adminEmail,
      password: 'admin123',
      phone: '0123456795',
      address: 'مقر الشركة',
      role: 'admin'
    });

    await admin.save();
    console.log('Created admin user:', admin.email);
    console.log('Credentials: admin@onlypart.com / admin123');
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin user:', err);
    process.exit(1);
  }
})();


