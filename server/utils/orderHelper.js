import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

/**
 * Generates a readable, unique order number such as AB-20261207-1001.
 */
export async function generateOrderNumber() {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('');
  const prefix = `AB-${datePart}-`;

  const latestOrder = await Order.findOne({ orderNumber: new RegExp(`^${prefix}`) })
    .sort({ createdAt: -1 })
    .select('orderNumber')
    .lean();

  let seq = 1001;
  if (latestOrder && latestOrder.orderNumber) {
    const parts = latestOrder.orderNumber.split('-');
    const lastSeq = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(lastSeq)) {
      seq = lastSeq + 1;
    }
  }

  return `${prefix}${seq}`;
}

/**
 * Validates requested items against the database, snaps product name & price,
 * and computes subtotal & total strictly on the backend.
 */
export async function buildOrderItemsAndTotals(rawItems, { requireAvailable = true } = {}) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('Please add at least one product to the order.');
    err.statusCode = 400;
    throw err;
  }

  // Merge duplicate productIds cleanly if the client sent separate entries
  const quantityById = new Map();
  for (const entry of rawItems) {
    const productId = entry?.productId || entry?._id || entry?.product;
    const qty = Number(entry?.quantity);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      const err = new Error('One or more selected products have an invalid ID.');
      err.statusCode = 400;
      throw err;
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 500) {
      const err = new Error('Product quantity must be a whole number between 1 and 500.');
      err.statusCode = 400;
      throw err;
    }

    const key = String(productId);
    quantityById.set(key, (quantityById.get(key) || 0) + qty);
  }

  const productIds = Array.from(quantityById.keys());
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const items = [];
  let subtotal = 0;

  for (const [id, quantity] of quantityById.entries()) {
    const product = productMap.get(id);
    if (!product) {
      const err = new Error('One of the selected products no longer exists.');
      err.statusCode = 404;
      throw err;
    }
    if (requireAvailable && !product.isAvailable) {
      const err = new Error(`"${product.name}" is currently unavailable.`);
      err.statusCode = 400;
      throw err;
    }

    const unitPrice = Number(product.price);
    const lineTotal = Math.round(unitPrice * quantity * 100) / 100;
    subtotal += lineTotal;

    items.push({
      product: product._id,
      name: product.name,
      price: unitPrice,
      quantity,
      lineTotal,
    });
  }

  subtotal = Math.round(subtotal * 100) / 100;
  return { items, subtotal, total: subtotal };
}
