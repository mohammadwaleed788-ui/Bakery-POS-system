import { Router } from 'express';
import {
  getPublicProducts,
  getPublicProductById,
  getPublicCategories,
  createGuestOrder,
  createContactMessage,
} from '../controllers/publicController.js';

const router = Router();

router.get('/products', getPublicProducts);
router.get('/products/:id', getPublicProductById);
router.get('/categories', getPublicCategories);
router.post('/orders', createGuestOrder);
router.post('/contact', createContactMessage);

export default router;
