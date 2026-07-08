import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Public route to fetch configuration settings
router.get('/', getSettings);

// Admin-only route to update configuration
router.put('/', authenticateToken, updateSettings);

export default router;
