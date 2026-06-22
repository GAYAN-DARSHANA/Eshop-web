/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Seller {
  name: string;
  rating: number;
  feedbackCount: number;
}

export interface SpecItem {
  label: string;
  value: string;
}

export interface BidHistoryItem {
  bidder: string;
  amount: number;
  time: string;
}

export interface Product {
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
  endTime: number; // Date.now() timestamp when it ends
  currentBid?: number; // active for auction
  bidsCount?: number;  // active for auction
  bidsHistory?: BidHistoryItem[];
  buyItNowPrice?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedType: 'bid' | 'buy';
  bidAmount?: number;
}

export interface TrackingLog {
  status: string;
  location: string;
  timestamp: string;
}

export interface Order {
  id: string; // Tracking ID like EB-SL-10294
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

export interface User {
  username: string;
  role: 'admin' | 'customer';
  name: string;
  email: string;
  phone?: string;
  address?: string;
}
