import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order from '../models/Order.js';
import ContactMessage from '../models/ContactMessage.js';
import { buildOrderItemsAndTotals, generateOrderNumber } from '../utils/orderHelper.js';

export async function getPublicProducts(req, res, next) {
  try {
    const { category, featured, search } = req.query;
    const filter = { isAvailable: true };

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    }
    if (featured === 'true') {
      filter.isFeatured = true;
    }
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .sort({ isFeatured: -1, createdAt: 1 })
      .lean();

    res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function getPublicProductById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const product = await Product.findById(id).populate('category', 'name').lean();
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json(product);
  } catch (error) {
    next(error);
  }
}

export async function getPublicCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json(categories);
  } catch (error) {
    next(error);
  }
}

export async function createGuestOrder(req, res, next) {
  try {
    const { customerName, customerPhone, customerAddress, notes, items, paymentMethod } = req.body;

    if (!customerName || !String(customerName).trim()) {
      return res.status(400).json({ message: 'Customer name is required.' });
    }
    if (!customerPhone || !String(customerPhone).trim()) {
      return res.status(400).json({ message: 'Phone number is required.' });
    }

    const allowedOnlineMethods = ['Cash on Delivery', 'Bank Transfer', 'Cash'];
    const safePaymentMethod = allowedOnlineMethods.includes(paymentMethod)
      ? paymentMethod
      : 'Cash on Delivery';

    const { items: verifiedItems, subtotal, total } = await buildOrderItemsAndTotals(items, {
      requireAvailable: true,
    });
    const orderNumber = await generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      source: 'online',
      customerName: String(customerName).trim(),
      customerPhone: String(customerPhone).trim(),
      customerAddress: customerAddress ? String(customerAddress).trim() : '',
      items: verifiedItems,
      subtotal,
      total,
      paymentMethod: safePaymentMethod,
      paymentStatus: 'Pending',
      status: 'Pending',
      notes: notes ? String(notes).trim() : '',
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export async function createContactMessage(req, res, next) {
  try {
    const { name, phone, email, message } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Please enter your name.' });
    }
    if ((!phone || !String(phone).trim()) && (!email || !String(email).trim())) {
      return res.status(400).json({ message: 'Please provide a phone number or email address.' });
    }
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Please enter your message.' });
    }

    const saved = await ContactMessage.create({
      name: String(name).trim(),
      phone: phone ? String(phone).trim() : '',
      email: email ? String(email).trim() : '',
      message: String(message).trim(),
    });

    res.status(201).json({
      message: 'Thank you for reaching out! We have received your message.',
      contactMessage: saved,
    });
  } catch (error) {
    next(error);
  }
}
