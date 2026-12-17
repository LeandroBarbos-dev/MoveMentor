import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

export const fichaRouter = Router();
export const fichaExercicioRouter = Router();

const fichaSchema = z.object({
  Nome: z.string().trim().min(1, 'Nome obrigatório'),
  Descricao: z.string().optional().nullable(),
});

const fichaExSchema = z.object({
  IDFicha: z.coerce.number().int().positive(),
  IDExercicio: z.coerce.number().int().positive(),
  Series: z.coerce.number().int().positive(),
  Repeticoes: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : Number(v)), z.number().int().nullable().optional()),
  Tempo: z.string().nullable().optional(),
});

const SELECT_FICHA = `
  id_ficha AS "IDFicha",
  id_usuario AS "IDUsuario",
  nome AS "Nome",
  descricao AS "Descricao",
  TO_CHAR(data_de_cadastro, 'YYYY-MM-DD') AS "DataDeCadastro"
`;

fichaRouter.get('/usu/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FICHA} FROM ficha WHERE id_usuario = $1 AND flag = TRUE ORDER BY id_ficha DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

fichaRouter.get('/byid/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FICHA} FROM ficha WHERE id_ficha = $1 AND id_usuario = $2 AND flag = TRUE`,
      [Number(req.params.id), req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Ficha não encontrada.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

fichaRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = fichaSchema.parse(req.body);
    const result = await pool.query(
      `INSERT INTO ficha (id_usuario, nome, descricao, data_de_cadastro, flag)
       VALUES ($1, $2, $3, CURRENT_DATE, TRUE)
       RETURNING ${SELECT_FICHA}`,
      [req.userId, d.Nome, d.Descricao || '']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

fichaRouter.put('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.body.IDFicha);
    const d = fichaSchema.parse(req.body);
    const result = await pool.query(
      `UPDATE ficha SET nome = $1, descricao = $2
       WHERE id_ficha = $3 AND id_usuario = $4 AND flag = TRUE
       RETURNING ${SELECT_FICHA}`,
      [d.Nome, d.Descricao || '', id, req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Ficha não encontrada.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

fichaRouter.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.query(
      'UPDATE ficha SET flag = FALSE WHERE id_ficha = $1 AND id_usuario = $2',
      [Number(req.params.id), req.userId]
    );
    res.json({ message: 'Ficha removida com sucesso.' });
  } catch (err) {
    next(err);
  }
});

fichaExercicioRouter.get('/ficha/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT fe.id_ficha AS "IDFicha", fe.id_exercicio AS "IDExercicio",
              fe.series AS "Series", fe.repeticoes AS "Repeticoes",
              TO_CHAR(fe.tempo, 'HH24:MI:SS') AS "Tempo"
       FROM fichaexercicio fe
       JOIN ficha f ON f.id_ficha = fe.id_ficha
       WHERE fe.id_ficha = $1 AND f.id_usuario = $2`,
      [Number(req.params.id), req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

fichaExercicioRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = fichaExSchema.parse(req.body);
    const owns = await pool.query(
      'SELECT 1 FROM ficha WHERE id_ficha = $1 AND id_usuario = $2',
      [d.IDFicha, req.userId]
    );
    if (owns.rows.length === 0) {
      res.status(403).json({ error: 'Ficha não pertence ao usuário.' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO fichaexercicio (id_ficha, id_exercicio, series, repeticoes, tempo)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id_ficha, id_exercicio)
       DO UPDATE SET series = EXCLUDED.series, repeticoes = EXCLUDED.repeticoes, tempo = EXCLUDED.tempo
       RETURNING id_ficha AS "IDFicha", id_exercicio AS "IDExercicio",
                 series AS "Series", repeticoes AS "Repeticoes",
                 TO_CHAR(tempo, 'HH24:MI:SS') AS "Tempo"`,
      [d.IDFicha, d.IDExercicio, d.Series, d.Repeticoes ?? null, d.Tempo || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});
