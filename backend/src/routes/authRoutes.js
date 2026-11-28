import express from 'express';
import { register, login, getMe, googleAuth, updateProfile } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { authRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Define authentication routes with brute-force rate limiter
router.post('/register', authRateLimiter(15, 60000), register);
router.post('/login', authRateLimiter(20, 60000), login);
router.post('/google', googleAuth);
router.post('/firebase-login', googleAuth);
router.get('/me', authenticateToken, getMe);
router.put('/profile', authenticateToken, updateProfile);

export default router;
