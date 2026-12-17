import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

const comentarioSchema = z.object({
  IDExercicio: z.coerce.number().int().positive(),
  Comentario: z.string().trim().min(3, 'Comentário muito curto').max(500),
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = comentarioSchema.parse(req.body);
    const result = await pool.query(
      `INSERT INTO comentario (id_usuario, id_exercicio, comentario, lido, resolvido)
       VALUES ($1, $2, $3, FALSE, FALSE)
       RETURNING id_comentario AS "IDComentario", id_usuario AS "IDUsuario",
                 id_exercicio AS "IDExercicio", comentario AS "Comentario",
                 lido AS "Lido", resolvido AS "Resolvido"`,
      [req.userId, d.IDExercicio, d.Comentario]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
