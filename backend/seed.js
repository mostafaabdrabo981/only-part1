// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// require('dotenv').config();

// // Import models
// const User = require('./models/User');
// const Product = require('./models/Product');
// const Order = require('./models/Order');
// const Cart = require('./models/Cart');
// const Favorite = require('./models/Favorite');

// // Sample data
// const sampleUsers = [
//   {
//     name: 'أحمد محمد',
//     email: 'ahmed@test.com',
//     password: '123456',
//     phone: '0123456789',
//     address: 'القاهرة، مصر',
//     role: 'client'
//   },
//   {
//     name: 'سارة أحمد',
//     email: 'sara@test.com',
//     password: '123456',
//     phone: '0123456790',
//     address: 'الإسكندرية، مصر',
//     role: 'client'
//   },
//   {
//     name: 'محمد علي',
//     email: 'mohamed@test.com',
//     password: '123456',
//     phone: '0123456791',
//     address: 'الجيزة، مصر',
//     role: 'trader',
//     traderStatus: 'approved',
//     storeName: 'متجر قطع الغيار',
//     businessPhone: '0123456792',
//     businessType: 'قطع غيار السيارات',
//     businessDescription: 'متجر متخصص في قطع غيار السيارات الأصلية'
//   },
//   {
//     name: 'فاطمة حسن',
//     email: 'fatma@test.com',
//     password: '123456',
//     phone: '0123456793',
//     address: 'المنوفية، مصر',
//     role: 'trader',
//     traderStatus: 'approved',
//     storeName: 'متجر الإلكترونيات',
//     businessPhone: '0123456794',
//     businessType: 'الإلكترونيات',
//     businessDescription: 'متجر متخصص في الأجهزة الإلكترونية'
//   },
//   {
//     name: 'مدير النظام',
//     email: 'admin@onlypart.com',
//     password: 'admin123',
//     phone: '0123456795',
//     address: 'مقر الشركة',
//     role: 'admin'
//   }
// ];

// const sampleProducts = [
//   {
//     name: 'قطع غيار محرك السيارة',
//     description: 'قطع غيار عالية الجودة لمحرك السيارة، مصنوعة من أفضل المواد',
//     price: 150.00,
//     category: 'auto-parts',
//     images: ['https://via.placeholder.com/300x200?text=Engine+Parts'],
//     mainImage: 'https://via.placeholder.com/300x200?text=Engine+Parts',
//     stock: 50,
//     tags: ['محرك', 'قطع غيار', 'سيارة'],
//     specifications: {
//       'المادة': 'صلب عالي الجودة',
//       'الضمان': 'سنة واحدة',
//       'المناسبة ل': 'جميع أنواع السيارات'
//     }
//   },
//   {
//     name: 'فلاتر الهواء',
//     description: 'فلاتر هواء نظيفة للمحرك، تحسن من أداء المحرك',
//     price: 45.00,
//     category: 'auto-parts',
//     images: ['https://via.placeholder.com/300x200?text=Air+Filter'],
//     mainImage: 'https://via.placeholder.com/300x200?text=Air+Filter',
//     stock: 100,
//     tags: ['فلتر', 'هواء', 'محرك'],
//     specifications: {
//       'المادة': 'ورق خاص',
//       'العمر الافتراضي': '10,000 كم',
//       'المناسبة ل': 'جميع أنواع السيارات'
//     }
//   },
//   {
//     name: 'هاتف ذكي',
//     description: 'هاتف ذكي حديث مع كاميرا عالية الدقة وشاشة كبيرة',
//     price: 2500.00,
//     category: 'electronics',
//     images: ['https://via.placeholder.com/300x200?text=Smartphone'],
//     mainImage: 'https://via.placeholder.com/300x200?text=Smartphone',
//     stock: 25,
//     tags: ['هاتف', 'ذكي', 'كاميرا'],
//     specifications: {
//       'الشاشة': '6.1 بوصة',
//       'الكاميرا': '48 ميجابكسل',
//       'البطارية': '4000 مللي أمبير'
//     }
//   },
//   {
//     name: 'لابتوب للألعاب',
//     description: 'لابتوب قوي للألعاب مع معالج سريع وبطاقة رسومات عالية',
//     price: 15000.00,
//     category: 'electronics',
//     images: ['https://via.placeholder.com/300x200?text=Gaming+Laptop'],
//     mainImage: 'https://via.placeholder.com/300x200?text=Gaming+Laptop',
//     stock: 10,
//     tags: ['لابتوب', 'ألعاب', 'قوي'],
//     specifications: {
//       'المعالج': 'Intel i7',
//       'الذاكرة': '16 جيجابايت',
//       'البطاقة الرسومية': 'RTX 3060'
//     }
//   },
//   {
//     name: 'قميص قطني',
//     description: 'قميص قطني مريح ومناسب لجميع المناسبات',
//     price: 120.00,
//     category: 'clothing',
//     images: ['https://via.placeholder.com/300x200?text=Cotton+Shirt'],
//     mainImage: 'https://via.placeholder.com/300x200?text=Cotton+Shirt',
//     stock: 75,
//     tags: ['قميص', 'قطن', 'مريح'],
//     specifications: {
//       'المادة': '100% قطني',
//       'الألوان المتوفرة': 'أبيض، أزرق، أسود',
//       'المقاسات': 'S, M, L, XL'
//     }
//   }
// ];

// // Connect to MongoDB
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/onlypart')
//   .then(() => {
//     console.log('✅ Connected to MongoDB');
//     seedDatabase();
//   })
//   .catch(err => {
//     console.error('❌ MongoDB connection error:', err);
//     process.exit(1);
//   });

// async function seedDatabase() {
//   try {
//     console.log('🌱 Starting database seeding...');

//     // Clear existing data
//     await User.deleteMany({});
//     await Product.deleteMany({});
//     await Order.deleteMany({});
//     await Cart.deleteMany({});
//     await Favorite.deleteMany({});
//     console.log('🧹 Cleared existing data');

//     // Create users
//     const createdUsers = [];
//     for (const userData of sampleUsers) {
//       const user = new User(userData);
//       await user.save();
//       createdUsers.push(user);
//       console.log(`👤 Created user: ${user.name} (${user.email})`);
//     }

//     // Create products
//     const traders = createdUsers.filter(user => user.role === 'trader');
//     for (let i = 0; i < sampleProducts.length; i++) {
//       const productData = {
//         ...sampleProducts[i],
//         traderId: traders[i % traders.length]._id
//       };
//       const product = new Product(productData);
//       await product.save();
//       console.log(`📦 Created product: ${product.name}`);
//     }

//     // Create sample orders
//     const clients = createdUsers.filter(user => user.role === 'client');
//     if (clients.length > 0 && traders.length > 0) {
//       const products = await Product.find();
      
//       for (let i = 0; i < 3; i++) {
//         const order = new Order({
//           userId: clients[i % clients.length]._id,
//           traderId: traders[i % traders.length]._id,
//           products: [{
//             productId: products[i % products.length]._id,
//             quantity: Math.floor(Math.random() * 3) + 1,
//             price: products[i % products.length].price
//           }],
//           shippingAddress: clients[i % clients.length].address,
//           paymentMethod: 'cash',
//           status: ['pending', 'confirmed', 'in-progress'][i]
//         });
//         await order.save();
//         console.log(`📋 Created order: ${order._id}`);
//       }

//       // Create sample cart for the first client
//       if (products.length > 0) {
//         const clientCart = new Cart({
//           userId: clients[0]._id,
//           items: [
//             {
//               productId: products[0]._id,
//               quantity: 2,
//               price: products[0].price
//             },
//             {
//               productId: products[1]._id,
//               quantity: 1,
//               price: products[1].price
//             }
//           ]
//         });
//         await clientCart.save();
//         console.log(`🛒 Created cart for ${clients[0].name}`);
//       }

//       // Create sample favorites for the first client
//       if (products.length > 0) {
//         const clientFavorites = [
//           new Favorite({ userId: clients[0]._id, productId: products[2]._id }),
//           new Favorite({ userId: clients[0]._id, productId: products[3]._id })
//         ];
//         await Favorite.insertMany(clientFavorites);
//         console.log(`❤️ Created favorites for ${clients[0].name}`);
//       }
//     }

//     console.log('✅ Database seeding completed successfully!');
//     console.log(`📊 Created ${createdUsers.length} users`);
//     console.log(`📦 Created ${sampleProducts.length} products`);
//     console.log('📋 Created sample orders, cart, and favorites');
    
//     // Display sample data info
//     console.log('\n🔐 Sample Login Credentials:');
//     console.log('Client: ahmed@test.com / 123456');
//     console.log('Trader: mohamed@test.com / 123456');
//     console.log('Admin: admin@onlypart.com / admin123');
    
//     process.exit(0);
//   } catch (error) {
//     console.error('❌ Error seeding database:', error);
//     process.exit(1);
//   }
// }

