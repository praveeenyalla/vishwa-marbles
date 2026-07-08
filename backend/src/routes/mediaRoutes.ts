import { Router } from 'express';
import { uploadMedia, getMedia, getFolders, deleteMedia } from '../controllers/mediaController';
import { upload } from '../middlewares/upload';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

// Protect all media endpoints for Admin only
router.use(authenticateToken);

router.post('/upload', upload.array('files', 10), uploadMedia);
router.get('/', getMedia);
router.get('/folders', getFolders);
router.delete('/:id', deleteMedia);

export default router;
