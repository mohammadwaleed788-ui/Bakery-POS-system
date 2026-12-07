import { Router } from 'express';
import { requireAdmin } from '../middleware/adminAuth.js';
import {
  getAdminProfile,
  getDashboardSummary,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminOrders,
  getAdminOrderById,
  updateOrderStatus,
  createPosSale,
  getAdminSales,
  getContactMessages,
} from '../controllers/adminController.js';

const router = Router();

// Every admin route requires a valid Clerk session for the configured admin
router.use(requireAdmin);

router.get('/me', getAdminProfile);
router.get('/dashboard', getDashboardSummary);

router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/categories', getAdminCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/orders', getAdminOrders);
router.get('/orders/:id', getAdminOrderById);
router.patch('/orders/:id/status', updateOrderStatus);

router.post('/pos/checkout', createPosSale);
router.get('/sales', getAdminSales);
router.get('/messages', getContactMessages);

export default router;
