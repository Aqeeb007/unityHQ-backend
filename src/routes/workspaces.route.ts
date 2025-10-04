import express from 'express';
import workspaceController from '../controllers/workspace.controller';
import { requireAuth } from '../middlewares/authMiddleware';

const router = express.Router();

// Workspace routes
router.post('/', requireAuth, workspaceController.create);
router.get('/', requireAuth, workspaceController.findAll);

export default router;