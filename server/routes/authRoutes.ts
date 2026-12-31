import { Router } from 'express';
import { login, getMe, updateCredentials } from '../controllers/authController';

const router = Router();

router.post('/login', login);
router.get('/me', getMe);
router.put('/credentials', updateCredentials);

export default router;
