import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

export const corridaRouter = Router();
export const corridaCoordenadaRouter = Router();

const corridaSchema = z.object({
  Descricao: z.string().trim().min(1, 'Descrição obrigatória'),
  Distancia: z.coerce.number().min(0).default(0),
  Tempo: z.string().default('00:00:00'),
  DataRealizada: z.string().optional(),
  Calorias: z.coerce.number().int().min(0).default(0),
});

const coordSchema = z.object({
  IDCorrida: z.coerce.number().int().positive(),
  Latitude: z.coerce.number(),
  Longitude: z.coerce.number(),
  Ordem: z.coerce.number().int().positive(),
});

const batchCoordSchema = z.object({
  IDCorrida: z.coerce.number().int().positive(),
  coordenadas: z.array(
    z.object({
      Latitude: z.coerce.number(),
      Longitude: z.coerce.number(),
      Ordem: z.coerce.number().int().positive(),
    })
  ),
});

const SELECT_CORRIDA = `
  id_corrida AS "IDCorrida",
  id_usuario AS "IDUsuario",
  distancia::float AS "Distancia",
  TO_CHAR(tempo, 'HH24:MI:SS') AS "Tempo",
  TO_CHAR(data_realizada, 'YYYY-MM-DD') AS "DataRealizada",
  calorias AS "Calorias",
  descricao AS "Descricao"
`;

corridaRouter.get('/usu/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_CORRIDA} FROM corrida
       WHERE id_usuario = $1 AND flag = TRUE
       ORDER BY data_realizada DESC, id_corrida DESC`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

corridaRouter.get('/byid/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_CORRIDA} FROM corrida
       WHERE id_corrida = $1 AND id_usuario = $2 AND flag = TRUE`,
      [Number(req.params.id), req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Corrida não encontrada.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

corridaRouter.get('/bydate/:data/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_CORRIDA} FROM corrida
       WHERE data_realizada = $1 AND id_usuario = $2 AND flag = TRUE
       LIMIT 1`,
      [req.params.data, req.userId]
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    next(err);
  }
});

corridaRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = corridaSchema.parse(req.body);
    const dataRealizada = d.DataRealizada
      ? String(d.DataRealizada).split('T')[0]
      : new Date().toISOString().split('T')[0];

    const result = await pool.query(
      `INSERT INTO corrida (id_usuario, descricao, distancia, tempo, data_realizada, calorias, flag)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)
       RETURNING ${SELECT_CORRIDA}`,
      [req.userId, d.Descricao, d.Distancia, d.Tempo, dataRealizada, d.Calorias]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

corridaRouter.put('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.body.IDCorrida);
    const d = corridaSchema.parse(req.body);
    const result = await pool.query(
      `UPDATE corrida SET descricao = $1
       WHERE id_corrida = $2 AND id_usuario = $3 AND flag = TRUE
       RETURNING ${SELECT_CORRIDA}`,
      [d.Descricao, id, req.userId]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Corrida não encontrada.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

corridaRouter.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.query(
      'UPDATE corrida SET flag = FALSE WHERE id_corrida = $1 AND id_usuario = $2',
      [Number(req.params.id), req.userId]
    );
    res.json({ message: 'Corrida removida com sucesso.' });
  } catch (err) {
    next(err);
  }
});

corridaCoordenadaRouter.get('/corrida/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT cc.id_coordenada AS "IDCoordenada", cc.id_corrida AS "IDCorrida",
              cc.ordem AS "Ordem", cc.latitude AS "Latitude", cc.longitude AS "Longitude"
       FROM coordenadacorrida cc
       JOIN corrida c ON c.id_corrida = cc.id_corrida
       WHERE cc.id_corrida = $1 AND c.id_usuario = $2
       ORDER BY cc.ordem ASC`,
      [Number(req.params.id), req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

corridaCoordenadaRouter.post('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = coordSchema.parse(req.body);
    const owns = await pool.query(
      'SELECT 1 FROM corrida WHERE id_corrida = $1 AND id_usuario = $2',
      [d.IDCorrida, req.userId]
    );
    if (owns.rows.length === 0) {
      res.status(403).json({ error: 'Corrida não pertence ao usuário.' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO coordenadacorrida (id_corrida, ordem, latitude, longitude)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id_corrida, ordem) DO NOTHING
       RETURNING id_coordenada AS "IDCoordenada", id_corrida AS "IDCorrida",
                 ordem AS "Ordem", latitude AS "Latitude", longitude AS "Longitude"`,
      [d.IDCorrida, d.Ordem, d.Latitude, d.Longitude]
    );
    res.status(201).json(result.rows[0] || d);
  } catch (err) {
    next(err);
  }
});

// Novo endpoint otimizado: salva todo o percurso em uma única transação
corridaCoordenadaRouter.post('/batch', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const d = batchCoordSchema.parse(req.body);
    const owns = await pool.query(
      'SELECT 1 FROM corrida WHERE id_corrida = $1 AND id_usuario = $2',
      [d.IDCorrida, req.userId]
    );
    if (owns.rows.length === 0) {
      res.status(403).json({ error: 'Corrida não pertence ao usuário.' });
      return;
    }

    if (d.coordenadas.length === 0) {
      res.status(201).json({ inserted: 0 });
      return;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const c of d.coordenadas) {
        await client.query(
          `INSERT INTO coordenadacorrida (id_corrida, ordem, latitude, longitude)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (id_corrida, ordem) DO NOTHING`,
          [d.IDCorrida, c.Ordem, c.Latitude, c.Longitude]
        );
      }
      await client.query('COMMIT');
      res.status(201).json({ inserted: d.coordenadas.length });
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  } catch (err) {
    next(err);
  }
});
