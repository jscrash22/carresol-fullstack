// routes/logs.js — logs de errores del navegador (aditivo, público con límite).
import { Router } from 'express';
import { recibirLogCliente } from '../controllers/logsController.js';
import { validarLogCliente } from '../middleware/validators.js';
import { limiteLogsCliente } from '../middleware/rateLimit.js';

const router = Router();

router.post('/cliente', limiteLogsCliente, validarLogCliente, recibirLogCliente);

export default router;
