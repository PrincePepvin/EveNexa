import { Router } from 'express';
import { authenticate, authorizeRoles } from '../middleware/authenticate.js';

const router = Router();

router.get('/auth/me', authenticate, authorizeRoles('admin'), (req, res) => {
  res.json({ user: { id: req.auth.userId, role: req.auth.role } });
});

export default router;
