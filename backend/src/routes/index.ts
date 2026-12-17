import { Router } from 'express';
import authRoutes from './auth.routes';
import usuarioRoutes from './usuario.routes';
import dadosRoutes from './dados.routes';
import exercicioRoutes from './exercicio.routes';
import { fichaRouter, fichaExercicioRouter } from './ficha.routes';
import { treinoRouter, treinoExtraRouter } from './treino.routes';
import { corridaRouter, corridaCoordenadaRouter } from './corrida.routes';
import comentarioRoutes from './comentario.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'movementor-api', timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/usuario', usuarioRoutes);
router.use('/dadoscorporais', dadosRoutes);
router.use('/exercicio', exercicioRoutes);
router.use('/ficha', fichaRouter);
router.use('/fichaexercicio', fichaExercicioRouter);
router.use('/treino', treinoRouter);
router.use('/treinoextra', treinoExtraRouter);
router.use('/corrida', corridaRouter);
router.use('/corridacoordenada', corridaCoordenadaRouter);
router.use('/comentario', comentarioRoutes);

export default router;
