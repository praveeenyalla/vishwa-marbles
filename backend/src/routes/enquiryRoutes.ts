import { Router } from 'express';
import {
  createEnquiry,
  getEnquiries,
  updateEnquiryStatus,
  exportEnquiriesCSV
} from '../controllers/enquiryController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Public route to submit contact forms
router.post('/', createEnquiry);

// Admin-only routes
router.get('/', authenticateToken, getEnquiries);
router.get('/export', authenticateToken, exportEnquiriesCSV);
router.put('/:id', authenticateToken, updateEnquiryStatus);

export default router;
