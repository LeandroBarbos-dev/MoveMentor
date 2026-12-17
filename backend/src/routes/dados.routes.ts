import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

const numOpt = z.preprocess(
  (v) => (v === '' || v === undefined || v === null ? null : Number(v)),
  z.number().nullable().optional()
);

const dadosSchema = z.object({
  DataRegistro: z.string().optional(),
  Peso: z.coerce.number().positive('Peso deve ser positivo'),
  Altura: z.coerce.number().positive('Altura deve ser positiva'),
  PressaoMax: numOpt,
  PressaoMin: numOpt,
  Colesterol: numOpt,
  Glicose: numOpt,
  PercentualGordura: numOpt,
  MedidaAbdominal: numOpt,
});

const SELECT_FIELDS = `
  id_dados_corporais AS "IDDadosCorporais",
  id_usuario AS "IDUsuario",
  TO_CHAR(data_registro, 'YYYY-MM-DD') AS "DataRegistro",
  peso::float AS "Peso",
  altura::float AS "Altura",
  pressao_max AS "PressaoMax",
  pressao_min AS "PressaoMin",
  colesterol::float AS "Colesterol",
  glicose::float AS "Glicose",
  percentual_gordura::float AS "PercentualGordura",
  medida_abdominal::float AS "MedidaAbdominal"
`;

router.get('/usu/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FIELDS}
       FROM dadoscorporais
       WHERE id_usuario = $1 AND flag = TRUE
       ORDER BY data_registro ASC, id_dados_corporais ASC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/byid/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FIELDS}
       FROM dadoscorporais
       WHERE id_dados_corporais = $1 AND id_usuario = $2 AND flag = TRUE`,
      [Number(req.params.id), req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Registro não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = dadosSchema.parse(req.body);
    const dataRegistro = d.DataRegistro
      ? String(d.DataRegistro).split('T')[0]
      : new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `INSERT INTO dadoscorporais
         (id_usuario, data_registro, peso, altura, pressao_max, pressao_min,
          colesterol, glicose, percentual_gordura, medida_abdominal, flag)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE)
       RETURNING ${SELECT_FIELDS}`,
      [
        req.userId,
        dataRegistro,
        d.Peso,
        d.Altura,
        d.PressaoMax ?? null,
        d.PressaoMin ?? null,
        d.Colesterol ?? null,
        d.Glicose ?? null,
        d.PercentualGordura ?? null,
        d.MedidaAbdominal ?? null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.put('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.body.IDDadosCorporais);
    const d = dadosSchema.parse(req.body);
    const dataRegistro = d.DataRegistro
      ? String(d.DataRegistro).split('T')[0]
      : new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `UPDATE dadoscorporais
       SET data_registro = $1, peso = $2, altura = $3,
           pressao_max = $4, pressao_min = $5, colesterol = $6,
           glicose = $7, percentual_gordura = $8, medida_abdominal = $9
       WHERE id_dados_corporais = $10 AND id_usuario = $11 AND flag = TRUE
       RETURNING ${SELECT_FIELDS}`,
      [
        dataRegistro,
        d.Peso,
        d.Altura,
        d.PressaoMax ?? null,
        d.PressaoMin ?? null,
        d.Colesterol ?? null,
        d.Glicose ?? null,
        d.PercentualGordura ?? null,
        d.MedidaAbdominal ?? null,
        id,
        req.userId,
      ]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Registro não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.query(
      'UPDATE dadoscorporais SET flag = FALSE WHERE id_dados_corporais = $1 AND id_usuario = $2',
      [Number(req.params.id), req.userId]
    );
    res.json({ message: 'Registro removido com sucesso.' });
  } catch (err) {
    next(err);
  }
});

export default router;
