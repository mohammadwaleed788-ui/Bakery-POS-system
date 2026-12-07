import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Order, { ORDER_STATUSES, PAYMENT_STATUSES } from '../models/Order.js';
import ContactMessage from '../models/ContactMessage.js';
import { buildOrderItemsAndTotals, generateOrderNumber } from '../utils/orderHelper.js';

export function getAdminProfile(req, res) {
  res.json({
    authorized: true,
    user: req.adminUser,
  });
}

export async function getDashboardSummary(req, res, next) {
  try {
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      totalCategories,
      salesAgg,
      recentOrders,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'Pending' }),
      Order.countDocuments({ status: 'Completed' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Order.aggregate([
        {
          $match: {
            $or: [{ status: 'Completed' }, { paymentStatus: 'Paid' }],
            status: { $ne: 'Cancelled' },
          },
        },
        {
          $group: {
            _id: null,
            totalSales: { $sum: '$total' },
            salesCount: { $sum: 1 },
          },
        },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(6).lean(),
    ]);

    const summary = salesAgg[0] || { totalSales: 0, salesCount: 0 };

    res.json({
      totalOrders,
      pendingOrders,
      completedOrders,
      totalProducts,
      totalCategories,
      totalSales: summary.totalSales,
      salesCount: summary.salesCount,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
}

// ---------- Products ----------

export async function getAdminProducts(req, res, next) {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .lean();
    res.json(products);
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const { name, description, category, image, price, variant, isAvailable, isFeatured } =
      req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Product name is required.' });
    }
    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: 'Please select a valid category.' });
    }
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
    }

    const catExists = await Category.exists({ _id: category });
    if (!catExists) {
      return res.status(404).json({ message: 'Selected category was not found.' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : '',
      category,
      image: image && String(image).trim() ? String(image).trim() : '/images/products/brownies.jpg',
      price: numericPrice,
      variant: variant ? String(variant).trim() : '',
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
    });

    const populated = await product.populate('category', 'name');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const { name, description, category, image, price, variant, isAvailable, isFeatured } =
      req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Product name cannot be empty.' });
    }
    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ message: 'Invalid category.' });
      }
      const catExists = await Category.exists({ _id: category });
      if (!catExists) {
        return res.status(404).json({ message: 'Selected category was not found.' });
      }
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
      }
    }

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (category !== undefined) updates.category = category;
    if (image !== undefined) updates.image = String(image).trim() || '/images/products/brownies.jpg';
    if (price !== undefined) updates.price = Number(price);
    if (variant !== undefined) updates.variant = String(variant).trim();
    if (isAvailable !== undefined) updates.isAvailable = Boolean(isAvailable);
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);

    const updated = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).populate('category', 'name');

    if (!updated) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// ---------- Categories ----------

export async function getAdminCategories(req, res, next) {
  try {
    const [categories, productCounts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

    const countMap = new Map(productCounts.map((c) => [String(c._id), c.count]));
    const enriched = categories.map((cat) => ({
      ...cat,
      productCount: countMap.get(String(cat._id)) || 0,
    }));

    res.json(enriched);
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const existing = await Category.findOne({
      name: new RegExp(`^${String(name).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (existing) {
      return res.status(409).json({ message: 'A category with this name already exists.' });
    }

    const category = await Category.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : '',
    });

    res.status(201).json({ ...category.toObject(), productCount: 0 });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const { name, description } = req.body;
    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ message: 'Category name cannot be empty.' });
    }

    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();

    const updated = await Category.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const productCount = await Product.countDocuments({ category: id });
    res.json({ ...updated, productCount });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    const usedByProducts = await Product.countDocuments({ category: id });
    if (usedByProducts > 0) {
      return res.status(400).json({
        message: `Cannot delete category because ${usedByProducts} product(s) still belong to it. Reassign or delete those products first.`,
      });
    }

    const deleted = await Category.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    res.json({ message: 'Category deleted successfully.' });
  } catch (error) {
    next(error);
  }
}

// ---------- Orders ----------

export async function getAdminOrders(req, res, next) {
  try {
    const { source, status } = req.query;
    const filter = {};
    if (source === 'online' || source === 'pos') {
      filter.source = source;
    }
    if (status && ORDER_STATUSES.includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrderById(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const order = await Order.findById(id).lean();
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    const { status, paymentStatus } = req.body;
    const updates = {};

    if (status !== undefined) {
      if (!ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid order status.' });
      }
      updates.status = status;
      // Automatically mark completed orders as Paid if paymentStatus wasn't explicitly specified
      if (status === 'Completed' && paymentStatus === undefined) {
        updates.paymentStatus = 'Paid';
      }
    }

    if (paymentStatus !== undefined) {
      if (!PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({ message: 'Invalid payment status.' });
      }
      updates.paymentStatus = paymentStatus;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No valid fields provided for update.' });
    }

    const updated = await Order.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
}

// ---------- POS & Sales ----------

export async function createPosSale(req, res, next) {
  try {
    const { items, paymentMethod, customerName, customerPhone, notes } = req.body;

    if (!['Cash', 'Bank Transfer'].includes(paymentMethod)) {
      return res
        .status(400)
        .json({ message: 'POS payment method must be Cash or Bank Transfer.' });
    }

    const { items: verifiedItems, subtotal, total } = await buildOrderItemsAndTotals(items, {
      requireAvailable: false,
    });
    const orderNumber = await generateOrderNumber();

    const order = await Order.create({
      orderNumber,
      source: 'pos',
      customerName: customerName && String(customerName).trim()
        ? String(customerName).trim()
        : 'Walk-in Customer',
      customerPhone: customerPhone ? String(customerPhone).trim() : '',
      items: verifiedItems,
      subtotal,
      total,
      paymentMethod,
      paymentStatus: 'Paid',
      status: 'Completed',
      notes: notes ? String(notes).trim() : '',
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

export async function getAdminSales(req, res, next) {
  try {
    const sales = await Order.find({
      $or: [{ status: 'Completed' }, { paymentStatus: 'Paid' }],
      status: { $ne: 'Cancelled' },
    })
      .sort({ createdAt: -1 })
      .lean();

    let totalRevenue = 0;
    let cashTotal = 0;
    let bankTransferTotal = 0;
    let posRevenue = 0;
    let onlineRevenue = 0;

    for (const sale of sales) {
      const amount = Number(sale.total) || 0;
      totalRevenue += amount;
      if (sale.paymentMethod === 'Bank Transfer') {
        bankTransferTotal += amount;
      } else {
        cashTotal += amount;
      }
      if (sale.source === 'pos') {
        posRevenue += amount;
      } else {
        onlineRevenue += amount;
      }
    }

    res.json({
      summary: {
        totalSalesCount: sales.length,
        totalRevenue,
        cashTotal,
        bankTransferTotal,
        posRevenue,
        onlineRevenue,
      },
      sales,
    });
  } catch (error) {
    next(error);
  }
}

export async function getContactMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 }).lean();
    res.json(messages);
  } catch (error) {
    next(error);
  }
}
