import { Router } from 'express';
import {
  createBook,
  getBooks,
  getBookById,
  updateBook,
  deleteBook,
  addPage,
  updatePage,
  deletePage,
  reorderPages,
  duplicatePage
} from '../controllers/bookController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Public routes
router.get('/', getBooks);
router.get('/:id', getBookById);

// Admin-only routes
router.post('/', authenticateToken, createBook);
router.put('/:id', authenticateToken, updateBook);
router.delete('/:id', authenticateToken, deleteBook);

router.post('/:bookId/pages', authenticateToken, addPage);
router.put('/pages/:pageId', authenticateToken, updatePage);
router.delete('/pages/:pageId', authenticateToken, deletePage);
router.put('/:bookId/pages/reorder', authenticateToken, reorderPages);
router.post('/pages/:pageId/duplicate', authenticateToken, duplicatePage);

export default router;
