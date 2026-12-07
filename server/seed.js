import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Category from './models/Category.js';
import Product from './models/Product.js';

const initialCategories = [
  { name: 'Brownies', description: 'Rich, fudgy homemade chocolate brownies' },
  { name: 'Cookies', description: 'Soft-baked chocolate chip cookies with drizzle' },
  { name: 'Breads', description: 'Warm, wholesome homemade banana bread loaves' },
  { name: 'Cakes', description: 'Custom bento cakes and rich chocolate cakes' },
];

async function seedDatabase() {
  try {
    await connectDB();

    const categoryMap = new Map();
    for (const catData of initialCategories) {
      let category = await Category.findOne({ name: catData.name });
      if (!category) {
        category = await Category.create(catData);
      }
      categoryMap.set(catData.name, category._id);
    }

    const initialProducts = [
      {
        name: 'Fudge Chocolate Brownies',
        description:
          'Rich, dense homemade chocolate brownies topped with silky chocolate drizzle. Made fresh to order.',
        category: categoryMap.get('Brownies'),
        image: '/images/products/brownies.jpg',
        price: 1200,
        variant: 'Box of 4',
        isAvailable: true,
        isFeatured: true,
      },
      {
        name: 'Chocolate Chunk Cookies',
        description:
          'Golden baked cookies loaded with dark chocolate chunks and finished with chocolate drizzle.',
        category: categoryMap.get('Cookies'),
        image: '/images/products/cookies.jpg',
        price: 1000,
        variant: 'Box of 4',
        isAvailable: true,
        isFeatured: true,
      },
      {
        name: 'Seeded Banana Bread',
        description:
          'Moist homemade banana bread loaf studded with chocolate chips and topped with pumpkin & sunflower seeds.',
        category: categoryMap.get('Breads'),
        image: '/images/products/banana-bread.jpg',
        price: 1500,
        variant: '1 Loaf',
        isAvailable: true,
        isFeatured: true,
      },
      {
        name: 'Molten Chocolate Dream Cake',
        description:
          'Ultra-decadent chocolate sponge layered with warm gooey ganache and fresh cream topping.',
        category: categoryMap.get('Cakes'),
        image: '/images/products/molten-chocolate-cake.jpg',
        price: 2200,
        variant: '1 lb',
        isAvailable: true,
        isFeatured: true,
      },
      {
        name: 'Custom Heart Celebration Cake',
        description:
          'Hand-piped heart-shaped celebration cake customizable with your message and memories. Book 2–3 days in advance.',
        category: categoryMap.get('Cakes'),
        image: '/images/products/custom-heart-cake.jpg',
        price: 3500,
        variant: '2 lbs (Custom)',
        isAvailable: true,
        isFeatured: false,
      },
    ];

    for (const prodData of initialProducts) {
      const exists = await Product.findOne({ name: prodData.name });
      if (!exists) {
        await Product.create(prodData);
      }
    }

    console.log('Database seeded with Aroma Bakes categories and products.');
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
