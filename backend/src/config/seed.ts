import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import Settings from '../models/Settings';
import Product from '../models/Product';
import Book from '../models/Book';
import Page from '../models/Page';
import Media from '../models/Media';
import { connectDB } from './db';

const seed = async () => {
  try {
    console.log('Seeding Vishwa Marbles Database...');
    
    // Connect to database
    await connectDB();

    // 1. Clear existing data
    await User.deleteMany({});
    await Settings.deleteMany({});
    await Product.deleteMany({});
    await Book.deleteMany({});
    await Page.deleteMany({});
    await Media.deleteMany({});

    console.log('Cleared existing data.');

    // 2. Create Admin User
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      username: 'admin',
      password: hashedPassword,
      name: 'Vishwa Marbles Admin',
      role: 'admin',
    });
    await admin.save();
    console.log('Admin user created successfully (username: admin, password: admin123).');

    // 3. Create Default Settings
    const settings = new Settings();
    await settings.save();
    console.log('Default settings created successfully.');

    // 4. Create Mock Media items (placeholder local path URLs)
    const mockMedia = [
      { url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', filename: 'marble-villa-hero.jpg', fileType: 'image' },
      { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', filename: 'italian-marble-white.jpg', fileType: 'image' },
      { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', filename: 'granite-kitchen.jpg', fileType: 'image' },
      { url: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=800&q=80', filename: 'sanitary-ware-luxury.jpg', fileType: 'image' },
      { url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80', filename: 'interior-solutions-living.jpg', fileType: 'image' },
      { url: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80', filename: 'tiles-black-gold.jpg', fileType: 'image' }
    ];

    const savedMedia = await Media.insertMany(mockMedia);
    console.log('Mock media library items seeded.');

    // 5. Create Premium Products
    const mockProducts = [
      {
        name: 'Statue Carrara White',
        category: 'Imported Marble',
        description: 'Exquisite Carrara marble from Italy. Known for its distinct white background and elegant dark grey vein patterns.',
        images: [savedMedia[1].url],
        price: '$180 per sq. ft.',
        stock: 'In Stock',
        featured: true,
        tags: ['imported', 'italian', 'marble', 'luxury', 'white']
      },
      {
        name: 'Nero Portoro Black',
        category: 'Imported Marble',
        description: 'Premium black Italian marble displaying striking golden veins. Highly polished luxury interior option.',
        images: [savedMedia[5].url],
        price: '$320 per sq. ft.',
        stock: 'Limited Stock',
        featured: true,
        tags: ['imported', 'italian', 'marble', 'black', 'gold']
      },
      {
        name: 'Imperial Gold Granite',
        category: 'Granite',
        description: 'Hard-wearing Indian granite featuring a rich gold color background with subtle quartz patterns.',
        images: [savedMedia[2].url],
        price: '$45 per sq. ft.',
        stock: 'In Stock',
        featured: true,
        tags: ['granite', 'gold', 'indian', 'countertop']
      },
      {
        name: 'Luxury Matt Quartz',
        category: 'Quartz',
        description: 'Engineered quartz slab with pristine finish, heat resistant, perfect for high-end kitchen worktops.',
        images: [savedMedia[4].url],
        price: '$65 per sq. ft.',
        stock: 'In Stock',
        featured: false,
        tags: ['quartz', 'kitchen', 'countertop']
      },
      {
        name: 'Gold Plated Premium Faucet',
        category: 'Sanitary Ware',
        description: '24k gold-plated luxurious sanitaryware faucet. Designer piece with smooth water flow controller.',
        images: [savedMedia[3].url],
        price: '$850',
        stock: 'In Stock',
        featured: true,
        tags: ['sanitary', 'faucet', 'gold', 'designer']
      }
    ];

    await Product.insertMany(mockProducts);
    console.log('Premium products seeded.');

    // 6. Create Premium Catalog Books & Pages
    const marbleBook = new Book({
      title: 'Imported Marble Collection',
      description: 'Exclusive Italian and Greek Marbles chosen for ultra-luxury residential projects.',
      coverImage: savedMedia[1].url,
      order: 0,
      isActive: true,
    });
    await marbleBook.save();

    const graniteBook = new Book({
      title: 'Granite & Quartz Collection',
      description: 'Premium, heavy-duty natural granites and engineered quartz slabs for countertops and flooring.',
      coverImage: savedMedia[2].url,
      order: 1,
      isActive: true,
    });
    await graniteBook.save();

    console.log('Catalog Books seeded.');

    // Seed Pages for Marble Book
    // Page 1 (Front/Back)
    const marblePage1 = new Page({
      bookId: marbleBook._id,
      order: 1,
      front: {
        images: [
          {
            id: 'img-carrara',
            url: savedMedia[1].url,
            x: 10,
            y: 10,
            width: 80,
            height: 50,
            rotation: 0,
            caption: 'Carrara Statuario slab installation'
          }
        ],
        materialName: 'Carrara Statuario Extra',
        description: 'Originating from Tuscany, Italy, Carrara Statuario is the pinnacle of luxury stones, favored by sculptors and royal architects alike.',
        price: '$240 / sq. ft.',
        stock: 'Available in Slab sizes 10x6 ft',
        tags: ['Italian Marble', 'White Marble']
      },
      back: {
        images: [
          {
            id: 'img-portoro',
            url: savedMedia[5].url,
            x: 15,
            y: 15,
            width: 70,
            height: 50,
            rotation: -5,
            caption: 'Nero Portoro high-gloss polish'
          }
        ],
        materialName: 'Nero Portoro Luxury Black',
        description: 'A deeply dark, authentic Italian marble featuring bold, crystalline streaks of rich amber gold veins.',
        price: '$350 / sq. ft.',
        stock: '15 Slabs Available',
        tags: ['Italian Marble', 'Black Marble']
      }
    });
    await marblePage1.save();

    // Page 2 (Front/Back)
    const marblePage2 = new Page({
      bookId: marbleBook._id,
      order: 2,
      front: {
        images: [
          {
            id: 'img-sanitary',
            url: savedMedia[3].url,
            x: 10,
            y: 10,
            width: 80,
            height: 50,
            rotation: 0,
            caption: 'Master Bath luxury fixtures'
          }
        ],
        materialName: 'Luxury Gold Sanitary Ware',
        description: 'Complete sanitary solutions configured with customized vanity counters and designer premium fixtures.',
        price: 'Price on Request',
        stock: 'Pre-order',
        tags: ['Sanitary Ware', 'Bathroom Suite']
      },
      back: {
        images: [
          {
            id: 'img-villa',
            url: savedMedia[0].url,
            x: 5,
            y: 5,
            width: 90,
            height: 60,
            rotation: 0,
            caption: 'Living Area floor cladding'
          }
        ],
        materialName: 'Polished Flooring Solutions',
        description: 'Our team specializes in premium book-match marble laying with seamless joints and high-gloss mirror-shine crystallizer finish.',
        price: 'Contact for Quote',
        stock: 'Installation Service',
        tags: ['Interior Solutions', 'Book-Matching']
      }
    });
    await marblePage2.save();

    console.log('Catalog pages seeded.');
    console.log('Seeding finished successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seed();
