import express from 'express';
import authController from '../controllers/auth.controller';
import { requireAuth } from '../middlewares/authMiddleware';

const router = express.Router();

// Auth routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/logout', requireAuth, authController.logout);

export default router;
