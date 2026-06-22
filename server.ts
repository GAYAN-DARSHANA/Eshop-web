/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'fs';
import crypto from 'crypto';

dotenv.config();

const DB_FILE = path.join(process.cwd(), 'db_store.json');

// Interface structures matching client types
interface Seller {
  name: string;
  rating: number;
  feedbackCount: number;
}

interface SpecItem {
  label: string;
  value: string;
}

interface BidHistoryItem {
  bidder: string;
  amount: number;
  time: string;
}

interface Product {
  id: string;
  title: string;
  category: string;
  price: number;
  type: 'auction' | 'buy_it_now';
  condition: 'New' | 'Used (Like New)' | 'Refurbished' | 'Parts / Repair';
  description: string;
  image: string;
  specs: SpecItem[];
  location: string;
  seller: Seller;
  shippingPrice: number;
  endTime: number; 
  currentBid?: number;
  bidsCount?: number;
  bidsHistory?: BidHistoryItem[];
  buyItNowPrice?: number;
}

interface TrackingLog {
  status: string;
  location: string;
  timestamp: string;
}

interface Order {
  id: string;
  items: {
    productId: string;
    title: string;
    quantity: number;
    price: number;
    image: string;
    type: 'bid' | 'buy';
  }[];
  total: number;
  customer: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  trackingStatus: 'Order Placed' | 'Dispatched from Hub' | 'Shipped (SL Post)' | 'Out for Delivery' | 'Delivered';
  trackingLogs: TrackingLog[];
  placedTime: string;
  lastUpdated: string;
  comment?: string;
}

// Initial default catalog to seed database
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Certified Ceylon Blue Sapphire Ring - 6.4 Carats 18K White Gold',
    category: 'Jewelry & Watches',
    price: 3450,
    type: 'auction',
    condition: 'New',
    description: 'A masterpiece crafted in Ceylon. Featuring a genuine, certified 6.4 carats Royal Blue Sapphire sourced directly from the mines of Ratnapura, Sri Lanka. Adorned with brilliant-cut natural side diamonds and set in a luxurious 18K white gold band. Includes certificate of gemological authenticity.',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600',
    location: 'Ratnapura, Sri Lanka',
    seller: { name: 'CeylonGems_Official', rating: 99.8, feedbackCount: 1240 },
    shippingPrice: 45,
    endTime: Date.now() + 3 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000, // 3 days 4h from now
    currentBid: 3450,
    bidsCount: 14,
    bidsHistory: [
      { bidder: 's***8', amount: 3450, time: '2026-06-20T04:20:00Z' },
      { bidder: 'l***e', amount: 3300, time: '2026-06-19T22:15:00Z' },
      { bidder: 'a***p', amount: 3150, time: '2026-06-19T18:05:00Z' }
    ],
    buyItNowPrice: 4500,
    specs: [
      { label: 'Gemstone Type', value: 'Natural Blue Sapphire' },
      { label: 'Carat Weight', value: '6.40 Ct' },
      { label: 'Metal', value: '18K White Gold' },
      { label: 'Certification', value: 'Ratnapura Gem Bureau (RGB)' },
      { label: 'Origin', value: 'Sri Lanka (Ceylon)' }
    ]
  },
  {
    id: 'p2',
    title: 'Pure Organic Ceylon Pekoe Black Tea - Premium Hand-Picked Loose Leaf (500g)',
    category: 'Groceries (Ceylon Products)',
    price: 24,
    type: 'buy_it_now',
    condition: 'New',
    description: 'Experience the rich aroma and exquisite taste of 100% single-origin Ceylon Black Tea. Hand-picked at high-altitude tea gardens of Nuwara Eliya, Sri Lanka. This Pekoe grade loose leaf offers a bright golden color, smooth middle body, and a delicate floral finish. Sealed in foil for supreme freshness.',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
    location: 'Nuwara Eliya, Sri Lanka',
    seller: { name: 'PureCeylonTea_Direct', rating: 99.4, feedbackCount: 890 },
    shippingPrice: 0, // Free Shipping
    endTime: Date.now() + 15 * 24 * 60 * 60 * 1000, // 15 days
    specs: [
      { label: 'Tea Type', value: 'Pekoe Loose Leaf Black Tea' },
      { label: 'Weight', value: '500 Grams (1.1 lbs)' },
      { label: 'Culturing Zone', value: 'High-Grown (Above 6,000 ft)' },
      { label: 'Ingredients', value: '100% Organic Camellia Sinensis' },
      { label: 'Eco Certifications', value: 'USDA Organic, FairTrade' }
    ]
  },
  {
    id: 'p3',
    title: 'Authentic Traditional Hand-carved Sri Lankan Raksha Mask - Ambalangoda Gurulu',
    category: 'Collectibles & Antiques',
    price: 79,
    type: 'buy_it_now',
    condition: 'Used (Like New)',
    description: 'A genuine hand-carved Gurulu Raksha (Eagle Demon) mask manufactured in Ambalangoda, Sri Lanka, the historic capital of Sri Lankan folk puppetry and masks. This mask is sculpted using light, durable Kaduru wood (Strychnos nux-vomica), thoroughly dried, and painted meticulously using traditional, radiant eco-friendly pigments. Perfect as high-contrast wall art.',
    image: 'https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&q=80&w=600',
    location: 'Ambalangoda, Sri Lanka',
    seller: { name: 'LankaArtisans', rating: 100.0, feedbackCount: 312 },
    shippingPrice: 19,
    endTime: Date.now() + 8 * 24 * 60 * 60 * 1000, 
    specs: [
      { label: 'Material', value: 'Kaduru Wood (Tropical Light Wood)' },
      { label: 'Theme', value: 'Gurulu Raksha (Eagle Guardian)' },
      { label: 'Handicraft Location', value: 'Ambalangoda workshops' },
      { label: 'Dimensions', value: '12 x 10 x 5 inches' },
      { label: 'Hanger Included', value: 'Yes, back pre-wired loop' }
    ]
  },
  {
    id: 'p4',
    title: 'Sony WH-1000XM4 Wireless Noise-Cancelling Headphones - Midnight Black',
    category: 'Electronics',
    price: 135,
    type: 'auction',
    condition: 'Refurbished',
    description: 'Certified factory refurbished Sony headphones. Includes all original cables, carry case, and accessories. This industry-class wireless headphone provides supreme noise cancellation, smart adaptive sound control, 30 hours of battery life, and high-res audio pairing. Tested to be in 100% functional working state.',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    location: 'Colombo, Sri Lanka',
    seller: { name: 'RetroTech_Lanka', rating: 98.2, feedbackCount: 4320 },
    shippingPrice: 8,
    endTime: Date.now() + 1 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000, // 1 day 6h
    currentBid: 135,
    bidsCount: 8,
    bidsHistory: [
      { bidder: 'p***l', amount: 135, time: '2026-06-20T02:11:00Z' },
      { bidder: 'm***r', amount: 125, time: '2026-06-19T20:30:00Z' },
      { bidder: 'n***j', amount: 110, time: '2026-06-19T14:40:00Z' }
    ],
    buyItNowPrice: 185,
    specs: [
      { label: 'Form Factor', value: 'Over Ear' },
      { label: 'Noise Cancelling', value: 'Active (ANC Dual Sensor)' },
      { label: 'Battery Life', value: 'Up to 30 Hours' },
      { label: 'Connectivity', value: 'Bluetooth 5.0, NFC, 3.5mm Aux' },
      { label: 'Included warranty', value: '90-Day Seller Warranty' }
    ]
  },
  {
    id: 'p5',
    title: 'Apple iPhone 15 Pro Max - 256GB - Natural Titanium (Fully Unlocked)',
    category: 'Electronics',
    price: 1149,
    type: 'buy_it_now',
    condition: 'New',
    description: 'Brand new, sealed factory unlocked Apple iPhone 15 Pro Max in stunning Natural Titanium colorway. Sourced from authorized Apple resellers with global 1-year warranty coverage. Equipped with the groundbreaking A17 Pro chip, custom Action button, powerful 7-lens zoom camera setup, and long-lasting USB-C battery.',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=600',
    location: 'Colombo, Sri Lanka',
    seller: { name: 'PremiumStore_Lanka', rating: 99.1, feedbackCount: 15430 },
    shippingPrice: 6,
    endTime: Date.now() + 12 * 24 * 60 * 60 * 1000,
    specs: [
      { label: 'Network', value: 'Fully Unlocked (GSM & CDMA)' },
      { label: 'Storage', value: '256 GB' },
      { label: 'Color', value: 'Natural Titanium' },
      { label: 'Model Number', value: 'A2849' },
      { label: 'Condition Detail', value: '100% Brand New Sealed' }
    ]
  },
  {
    id: 'p6',
    title: 'Antique Handcrafted Ceylon Brass oil Lamp - Vintage Elephant Design (1940s)',
    category: 'Collectibles & Antiques',
    price: 210,
    type: 'auction',
    condition: 'Used (Like New)',
    description: 'Heavy solid brass antiquarian oil lamp from Kandy, Sri Lanka. Adorned with highly detailed engraving representing safety, luck, and traditional Ceylon elephants. Retains beautiful natural aging patina or can be polished for a bright gold finish. Fully functional oil wick chambers.',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=600',
    location: 'Kandy, Sri Lanka',
    seller: { name: 'KandyanHeritage', rating: 100.0, feedbackCount: 178 },
    shippingPrice: 28,
    endTime: Date.now() + 4 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000, // 4 days 2h
    currentBid: 210,
    bidsCount: 3,
    bidsHistory: [
      { bidder: 'k***t', amount: 210, time: '2026-06-20T01:50:00Z' },
      { bidder: 'h***9', amount: 195, time: '2026-06-19T11:20:00Z' }
    ],
    buyItNowPrice: 280,
    specs: [
      { label: 'Material', value: '100% Heirloom Solid Brass' },
      { label: 'Approximate Age', value: 'circa 1940 - Sri Lanka' },
      { label: 'Weight', value: '2.8 Kilograms' },
      { label: 'Design Theme', value: 'Sinhalese Traditional Elephant' },
      { label: 'Height', value: '18 inches' }
    ]
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'EB-SL-84910',
    placedTime: '2026-06-18T10:30:00Z',
    lastUpdated: '2026-06-19T14:15:00Z',
    items: [
      {
        productId: 'p2',
        title: 'Pure Organic Ceylon Pekoe Black Tea - Premium Hand-Picked Loose Leaf (500g)',
        quantity: 2,
        price: 24,
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
        type: 'buy'
      }
    ],
    total: 48,
    customer: {
      name: 'dgfashionmart',
      email: 'dgfashionmart@gmail.com',
      phone: '+94 77 1234567',
      address: 'No 45, Galle Road, Colombo 03, Sri Lanka'
    },
    trackingStatus: 'Shipped (SL Post)',
    trackingLogs: [
      { status: 'Shipped (SL Post)', location: 'Colombo International Central Mail Exchange (CME)', timestamp: '2026-06-19T14:15:00Z' },
      { status: 'Dispatched from Hub', location: 'Sri Lanka Post Nuwara Eliya Post Office', timestamp: '2026-06-18T16:45:00Z' },
      { status: 'Order Placed', location: 'Nuwara Eliya Sorting Facility', timestamp: '2026-06-18T10:30:00Z' }
    ]
  }
];

interface UserDbEntry {
  username: string;
  passwordHash: string;
  role: 'admin' | 'customer';
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

const INITIAL_USERS: UserDbEntry[] = [
  {
    username: 'admin',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    name: 'LankaBay Admin',
    email: 'admin@lankabay.lk',
  },
  {
    username: 'customer',
    passwordHash: hashPassword('customer123'),
    role: 'customer',
    name: 'John Doe',
    email: 'john@gmail.com',
    phone: '+94 77 1234567',
    address: 'No 120, Kandy Road, Kiribathgoda, Sri Lanka'
  }
];

// Helper to load/save JSON database file
function loadDatabase(): { products: Product[]; orders: Order[]; users: UserDbEntry[] } {
  const defaultDb = { products: INITIAL_PRODUCTS, orders: INITIAL_ORDERS, users: INITIAL_USERS };
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      // Migrate / ensure users array exists
      if (!parsed.users || !Array.isArray(parsed.users)) {
        parsed.users = INITIAL_USERS;
        saveDatabase(parsed);
      }
      return parsed;
    }
  } catch (err) {
    console.error('Failed reading db_store.json file, utilizing default memory data:', err);
  }
  
  // Seed initial if empty
  saveDatabase(defaultDb);
  return defaultDb;
}

function saveDatabase(db: { products: Product[]; orders: Order[]; users: UserDbEntry[] }) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write updates to db_store.json:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Helper/middleware to verify admin role
  const checkAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const role = req.headers['x-user-role'];
    if (role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    next();
  };

  // User Authentication Endpoints
  app.post('/api/auth/register', (req, res) => {
    try {
      const { username, password, name, email, role, phone, address } = req.body;
      if (!username || !password || !name || !email) {
        return res.status(400).json({ error: 'Username, password, name, and email are required.' });
      }

      const db = loadDatabase();
      const existingUser = db.users.find(u => u.username.toLowerCase() === username.toLowerCase());
      if (existingUser) {
        return res.status(400).json({ error: 'Username is already taken.' });
      }

      const newUser: UserDbEntry = {
        username: username.trim(),
        passwordHash: hashPassword(password),
        role: 'customer',
        name: name.trim(),
        email: email.trim(),
        phone: phone ? phone.trim() : undefined,
        address: address ? address.trim() : undefined
      };

      db.users.push(newUser);
      saveDatabase(db);

      // Return user object without passwordHash
      const { passwordHash: _, ...userWithoutHash } = newUser;
      res.status(201).json({ success: true, user: userWithoutHash });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required.' });
      }

      const db = loadDatabase();
      const user = db.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());
      if (!user) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      const hash = hashPassword(password);
      if (user.passwordHash !== hash) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }

      const { passwordHash: _, ...userWithoutHash } = user;
      res.json({ success: true, user: userWithoutHash });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Safe lazy initializer for Google Gen AI
  let aiClient: GoogleGenAI | null = null;
  function getAiClient(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is not defined.');
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build-ebay-lanka',
          }
        }
      });
    }
    return aiClient;
  }

  // System instructions for our smart eBay Sri Lanka e-commerce assistant
  const systemInstruction = `
    You are the "eBay Sri Lanka Smart Agent" (LankaBay AI Assistant), a dynamic, friendly, and knowledgeable automated e-commerce consultant.
    You assist buyers and administrators using eBay Sri Lanka.

    When conversing with users:
    - You know detailed aspects of Sri Lankan items like pure Ceylon Pekoe Tea, Ratnapura Blue Sapphires, Kandyan brassware, traditional Ambalangoda masks, and global electronics.
    - If asked in Sinhala (or Sinhala written in English lyrics - Singlish), answer in warm polite Sinhala. If asked in English, answer in beautiful English.
    - Assist buyers in recommending suitable products, calculating shipping, explaining bidding guidelines, and understanding how auctions work (e.g. current bid must increase, ending intervals).
    - Assist admins in compiling high-conversion eBay-style description models, crafting custom specifications, and generating professional item listings.
    - Keep responses concise, structured, and informative. Ensure a polite, highly helpful, and positive tone. Use formatting to make text extremely scannable.
  `;

  // Get products catalog
  app.get('/api/products', (req, res) => {
    const db = loadDatabase();
    res.json(db.products);
  });

  // Get orders list (For Admin)
  app.get('/api/orders', checkAdmin, (req, res) => {
    const db = loadDatabase();
    res.json(db.orders);
  });

  // Post new product (CRUD Admin)
  app.post('/api/products', checkAdmin, (req, res) => {
    try {
      const db = loadDatabase();
      const newProduct: Product = req.body;
      
      // Basic validation
      if (!newProduct.title || !newProduct.price) {
        return res.status(400).json({ error: 'Title and base price are required parameters.' });
      }

      // Generate clean ID
      newProduct.id = 'p_' + Date.now().toString(36);
      
      // Initial state configurations
      if (newProduct.type === 'auction') {
        newProduct.currentBid = newProduct.price;
        newProduct.bidsCount = 0;
        newProduct.bidsHistory = [];
      }
      
      db.products.unshift(newProduct);
      saveDatabase(db);
      res.status(201).json(newProduct);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // edit product (CRUD Admin)
  app.put('/api/products/:id', checkAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const db = loadDatabase();
      const index = db.products.findIndex(p => p.id === id);
      
      if (index === -1) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      const updated = { ...db.products[index], ...req.body };
      db.products[index] = updated;
      saveDatabase(db);
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete product (CRUD Admin)
  app.delete('/api/products/:id', checkAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const db = loadDatabase();
      const filtered = db.products.filter(p => p.id !== id);
      
      if (filtered.length === db.products.length) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      db.products = filtered;
      saveDatabase(db);
      res.json({ success: true, message: `Product ${id} deleted successfully.` });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Place a Bid on an auction item
  app.post('/api/products/:id/bid', (req, res) => {
    try {
      const { id } = req.params;
      const { bidderName, bidAmount } = req.body;

      if (!bidderName || !bidAmount) {
        return res.status(400).json({ error: 'Bidder name and bid amount are required.' });
      }

      const db = loadDatabase();
      const index = db.products.findIndex(p => p.id === id);

      if (index === -1) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      const product = db.products[index];

      if (product.type !== 'auction') {
        return res.status(400).json({ error: 'This product is not listed for biddings.' });
      }

      const currentHighest = product.currentBid || product.price;
      if (bidAmount <= currentHighest) {
        return res.status(400).json({ error: `Bid amount must exceed the current highest offer: $${currentHighest}` });
      }

      // Record bidding
      product.currentBid = bidAmount;
      product.bidsCount = (product.bidsCount || 0) + 1;
      
      if (!product.bidsHistory) {
        product.bidsHistory = [];
      }

      product.bidsHistory.unshift({
        bidder: bidderName.charAt(0) + '***' + bidderName.charAt(bidderName.length - 1),
        amount: bidAmount,
        time: new Date().toISOString()
      });

      db.products[index] = product;
      saveDatabase(db);
      res.json({ success: true, product });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Post Checkout / Create order
  app.post('/api/orders', (req, res) => {
    try {
      const db = loadDatabase();
      const { items, total, customer } = req.body;

      if (!items || !Array.isArray(items) || items.length === 0 || !customer) {
        return res.status(400).json({ error: 'Order items and customer details are required.' });
      }

      // Generate real Tracking ID
      const orderId = 'EB-SL-' + Math.floor(10000 + Math.random() * 90000).toString();

      const newOrder: Order = {
        id: orderId,
        placedTime: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        items,
        total,
        customer,
        trackingStatus: 'Order Placed',
        trackingLogs: [
          {
            status: 'Order Placed',
            location: items[0]?.location || 'Colombo Main sorting point',
            timestamp: new Date().toISOString()
          }
        ]
      };

      db.orders.unshift(newOrder);
      saveDatabase(db);
      res.status(201).json(newOrder);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // Query order by Tracking ID (For users tracking page)
  app.get('/api/orders/:id', (req, res) => {
    const { id } = req.params;
    const db = loadDatabase();
    const order = db.orders.find(o => o.id.toLowerCase() === id.trim().toLowerCase());
    
    if (!order) {
      return res.status(404).json({ error: 'No order found matches this Tracking ID.' });
    }
    res.json(order);
  });

  // Update order tracking status (For Admin)
  app.put('/api/orders/:id/tracking', checkAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const { trackingStatus, location, comment } = req.body;

      if (!trackingStatus || !location) {
        return res.status(400).json({ error: 'Tracking status and active location are required.' });
      }

      const db = loadDatabase();
      const index = db.orders.findIndex(o => o.id === id);

      if (index === -1) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      const order = db.orders[index];
      order.trackingStatus = trackingStatus;
      order.lastUpdated = new Date().toISOString();
      if (comment) order.comment = comment;

      // Add log
      order.trackingLogs.unshift({
        status: trackingStatus,
        location,
        timestamp: new Date().toISOString()
      });

      db.orders[index] = order;
      saveDatabase(db);
      res.json(order);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // AI Product Listing Generator route (Smart copywriter)
  app.post('/api/ai-generate', async (req, res) => {
    try {
      const { title, category, condition } = req.body;
      if (!title || !category) {
        return res.status(400).json({ error: 'Title and category are required.' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === '') {
        // Safe robust offline preset fallback when key isn't present
        return res.json({
          description: `This is a premium, genuine ${title} listed in beautiful ${condition} condition. Hand-sourced by Sri Lanka's finest local merchants, ensuring superior quality standards, reliable durability, and authentic design. Securely packaged and shipped direct from our sorting hubs to your destination with high-priority tracking.`,
          specs: [
            { label: 'Origin', value: 'Sri Lanka (Ceylon)' },
            { label: 'Merchant Grade', value: 'Certified Premium Sourced' },
            { label: 'Condition Detail', value: `${condition} standard` },
            { label: 'Shipped Via', value: 'LankaBay Post Priority' }
          ]
        });
      }

      const ai = getAiClient();
      const prompt = `You are a high-conversion professional e-commerce copywriter for LankaBay (eBay Sri Lanka).
      Generate a professional, highly descriptive, conversion-optimized marketing product description and exactly 4 or 5 key product specifications for a new item with these details:
      Product Title: "${title}"
      Category: "${category}"
      Condition: "${condition}"

      You MUST output ONLY a valid JSON object in this format (do not add markdown code blocks, do not add other text, return ONLY raw JSON):
      {
        "description": "A 3-paragraph detailed description of the item. Keep the tone premium, authentic, and highly persuasive, highlighting its natural Ceylon heritage, materials, benefits, and local pride. Wrap with a final comforting sentence about reliable shipping.",
        "specs": [
          { "label": "Key Specification Detail 1", "value": "Corresponding Spec Value 1" },
          { "label": "Key Specification Detail 2", "value": "Corresponding Spec Value 2" },
          { "label": "Key Specification Detail 3", "value": "Corresponding Spec Value 3" },
          { "label": "Key Specification Detail 4", "value": "Corresponding Spec Value 4" }
        ]
      }`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.85
        }
      });

      const responseText = response.text || '{}';
      let parsed = { description: '', specs: [] as any[] };
      try {
        parsed = JSON.parse(responseText.replace(/```json/g, '').replace(/```/g, '').trim());
      } catch (pe) {
        const match = responseText.match(/\{[\s\S]*\}/);
        if (match) {
          try {
            parsed = JSON.parse(match[0]);
          } catch(e) {}
        }
      }

      // Safeguard structure
      if (!parsed.description) {
        parsed.description = `Beautifully-made genuine ${title} soursed directly from local Sri Lankan producers. Exquisitely refined item in ${condition} shape, built for durable usage.`;
      }
      if (!parsed.specs || !Array.isArray(parsed.specs) || parsed.specs.length === 0) {
        parsed.specs = [
          { label: 'Origin', value: 'Sri Lanka' },
          { label: 'Condition', value: condition }
        ];
      }

      res.json(parsed);
    } catch (error: any) {
      console.error('AI copywriting error:', error);
      res.status(500).json({ error: error.message || 'AI compilation error' });
    }
  });

  // Smart Gemini AI assistance route
  app.post('/api/chat', async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'Messages array is required.' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey === '') {
        return res.status(200).json({
          text: 'LankaBay AI Assistant is online in Guest Mode. To activate Gemini AI for high-conversion descriptions, smart item recommendations, and instant post translation, please configure your GEMINI_API_KEY inside the Settings > Secrets menu.'
        });
      }

      const ai = getAiClient();
      
      const contents = messages.map((m: any) => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        }
      });

      res.json({ text: response.text || 'I experienced a brief delay in compiling that answer. Please ask again.' });
    } catch (error: any) {
      console.error('Error generating AI response:', error);
      res.status(500).json({ error: error.message || 'Server error occurred' });
    }
  });

  // Serve static files / Integration of Vite
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite middleware mounted in development mode');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Serving built static files in production mode');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LankaBay node-backend running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
