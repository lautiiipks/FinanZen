import { Router } from 'express';
import {
  create,
  getAll,
  getById,
  remove,
  update
} from '../controllers/account.controller.js';

const router = Router();

// Rutas CRUD de cuentas (/api/accounts)
router.get('/', getAll);
router.get('/:id', getById);
router.post('/', create);
router.patch('/:id', update);
router.delete('/:id', remove);

export default router;
