import { Router, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

const updateSchema = z.object({
  Nome: z.string().trim().min(2),
  Email: z.string().trim().email().toLowerCase(),
  Senha: z.string().min(6).optional().or(z.literal('')),
  DataNascimento: z.string().min(8),
  Genero: z.enum(['Masculino', 'Feminino', 'Outro']),
});

router.get('/byid/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (id !== req.userId) {
      res.status(403).json({ error: 'Acesso negado.' });
      return;
    }
    const result = await pool.query(
      `SELECT id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email",
              TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
              genero AS "Genero"
       FROM usuario
       WHERE id_usuario = $1 AND flag = TRUE`,
      [id]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = updateSchema.parse(req.body);
    let result;

    if (data.Senha && data.Senha.length >= 6) {
      const senhaHash = await bcrypt.hash(data.Senha, 10);
      result = await pool.query(
        `UPDATE usuario
         SET nome = $1, email = $2, senha = $3, data_nascimento = $4, genero = $5
         WHERE id_usuario = $6 AND flag = TRUE
         RETURNING id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email",
                   TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
                   genero AS "Genero"`,
        [data.Nome, data.Email, senhaHash, data.DataNascimento, data.Genero, req.userId]
      );
    } else {
      result = await pool.query(
        `UPDATE usuario
         SET nome = $1, email = $2, data_nascimento = $3, genero = $4
         WHERE id_usuario = $5 AND flag = TRUE
         RETURNING id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email",
                   TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
                   genero AS "Genero"`,
        [data.Nome, data.Email, data.DataNascimento, data.Genero, req.userId]
      );
    }

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Usuário não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    if (id !== req.userId) {
      res.status(403).json({ error: 'Acesso negado.' });
      return;
    }
    await pool.query('UPDATE usuario SET flag = FALSE WHERE id_usuario = $1', [id]);
    res.json({ message: 'Conta desativada com sucesso.' });
  } catch (err) {
    next(err);
  }
});

export default router;
