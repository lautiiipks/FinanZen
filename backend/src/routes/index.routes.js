
import { Router } from 'express';
import movementRoutes from './movement.routes.js';
import expenseRoutes from './expense.routes.js';
import accountRoutes from './account.routes.js';

const router = Router();

router.use('/movements', movementRoutes);
router.use('/expenses', expenseRoutes);
router.use('/accounts', accountRoutes);

router.get('/health', async (req, res) => {
  try {
    res.status(200).json({
      status: 'ok'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Internal server error'
    });
  }
});

export default router;
