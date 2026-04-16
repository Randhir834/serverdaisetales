import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { uploadMultiple } from '../middleware/upload.js';

const router = express.Router();

router.route('/')
  .get(getProducts)
  .post(uploadMultiple.array('images', 5), createProduct);

router.route('/:id')
  .get(getProduct)
  .put(uploadMultiple.array('images', 5), updateProduct)
  .delete(deleteProduct);

export default router;
