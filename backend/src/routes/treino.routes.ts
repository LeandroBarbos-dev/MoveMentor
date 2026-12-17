import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

export const treinoRouter = Router();
export const treinoExtraRouter = Router();

const treinoSchema = z.object({
  IDFicha: z.preprocess((v) => (v === '' || v === 0 || v === null || v === undefined ? null : Number(v)), z.number().int().nullable().optional()),
  Descricao: z.string().trim().min(1, 'Descrição obrigatória'),
  DataRealizada: z.string().optional(),
});

const treinoExtraSchema = z.object({
  IDTreino: z.coerce.number().int().positive(),
  IDExercicio: z.coerce.number().int().positive(),
  Situacao: z.coerce.boolean().optional().default(true),
  Series: z.coerce.number().int().positive(),
  Repeticoes: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : Number(v)), z.number().int().nullable().optional()),
  Tempo: z.string().nullable().optional(),
});

const SELECT_TREINO = `
  id_treino AS "IDTreino",
  id_usuario AS "IDUsuario",
  id_ficha AS "IDFicha",
  descricao AS "Descricao",
  TO_CHAR(data_realizada, 'YYYY-MM-DD') AS "DataRealizada"
`;

treinoRouter.get('/usu/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_TREINO} FROM treino
       WHERE id_usuario = $1 AND flag = TRUE
       ORDER BY data_realizada DESC, id_treino DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

treinoRouter.get('/byid/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_TREINO} FROM treino
       WHERE id_treino = $1 AND id_usuario = $2 AND flag = TRUE`,
      [Number(req.params.id), req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Treino não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

treinoRouter.get('/bydate/:data/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_TREINO} FROM treino
       WHERE data_realizada = $1 AND id_usuario = $2 AND flag = TRUE
       LIMIT 1`,
      [req.params.data, req.userId]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    next(err);
  }
});

treinoRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = treinoSchema.parse(req.body);
    const dataRealizada = d.DataRealizada
      ? String(d.DataRealizada).split('T')[0]
      : new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `INSERT INTO treino (id_usuario, id_ficha, descricao, data_realizada, flag)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING ${SELECT_TREINO}`,
      [req.userId, d.IDFicha ?? null, d.Descricao, dataRealizada]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

treinoRouter.put('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.body.IDTreino);
    const d = treinoSchema.parse(req.body);
    const result = await pool.query(
      `UPDATE treino SET descricao = $1, id_ficha = $2
       WHERE id_treino = $3 AND id_usuario = $4 AND flag = TRUE
       RETURNING ${SELECT_TREINO}`,
      [d.Descricao, d.IDFicha ?? null, id, req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Treino não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

treinoRouter.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.query(
      'UPDATE treino SET flag = FALSE WHERE id_treino = $1 AND id_usuario = $2',
      [Number(req.params.id), req.userId]
    );
    res.json({ message: 'Treino removido com sucesso.' });
  } catch (err) {
    next(err);
  }
});

treinoExtraRouter.get('/treino/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT te.id_treino AS "IDTreino", te.id_exercicio AS "IDExercicio",
              te.situacao AS "Situacao", te.series AS "Series",
              te.repeticoes AS "Repeticoes", TO_CHAR(te.tempo, 'HH24:MI:SS') AS "Tempo"
       FROM treinoextra te
       JOIN treino t ON t.id_treino = te.id_treino
       WHERE te.id_treino = $1 AND t.id_usuario = $2`,
      [Number(req.params.id), req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

treinoExtraRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = treinoExtraSchema.parse(req.body);
    const owns = await pool.query(
      'SELECT 1 FROM treino WHERE id_treino = $1 AND id_usuario = $2',
      [d.IDTreino, req.userId]
    );
    if (owns.rows.length === 0) {
      res.status(403).json({ error: 'Treino não pertence ao usuário.' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO treinoextra (id_treino, id_exercicio, situacao, series, repeticoes, tempo)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id_treino, id_exercicio)
       DO UPDATE SET situacao = EXCLUDED.situacao, series = EXCLUDED.series,
                     repeticoes = EXCLUDED.repeticoes, tempo = EXCLUDED.tempo
       RETURNING id_treino AS "IDTreino", id_exercicio AS "IDExercicio",
                 situacao AS "Situacao", series AS "Series",
                 repeticoes AS "Repeticoes", TO_CHAR(tempo, 'HH24:MI:SS') AS "Tempo"`,
      [d.IDTreino, d.IDExercicio, d.Situacao, d.Series, d.Repeticoes ?? null, d.Tempo || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});
