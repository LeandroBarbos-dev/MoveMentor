import { Router, Request, Response, NextFunction } from 'express';
import { pool } from '../config/db';

const router = Router();

const SELECT_FIELDS = `
  e.id_exercicio AS "IDExercicio",
  e.nome AS "Nome",
  e.descricao AS "Descricao",
  e.id_categoria AS "IDCategoria",
  c.nome AS "CategoriaNome",
  e.grupo_muscular AS "GrupoMuscular",
  e.nivel AS "Nivel",
  e.equipamento AS "Equipamento",
  e.imagem AS "Imagem",
  e.instrucoes AS "Instrucoes"
`;

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conditions: string[] = ['e.flag = TRUE'];
    const params: any[] = [];

    if (req.query.categoria) {
      params.push(Number(req.query.categoria));
      conditions.push(`e.id_categoria = $${params.length}`);
    }
    if (req.query.grupo) {
      params.push(String(req.query.grupo));
      conditions.push(`LOWER(e.grupo_muscular) = LOWER($${params.length})`);
    }
    if (req.query.nivel) {
      params.push(String(req.query.nivel));
      conditions.push(`LOWER(e.nivel) = LOWER($${params.length})`);
    }
    if (req.query.busca) {
      params.push(`%${String(req.query.busca)}%`);
      conditions.push(`(e.nome ILIKE $${params.length} OR e.descricao ILIKE $${params.length})`);
    }

    const result = await pool.query(
      `SELECT ${SELECT_FIELDS}
       FROM exercicio e
       LEFT JOIN categoria c ON c.id = e.id_categoria
       WHERE ${conditions.join(' AND ')}
       ORDER BY e.nome ASC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/categorias', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query('SELECT id, nome AS "Nome" FROM categoria ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

router.get('/filtros', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [categorias, grupos, niveis] = await Promise.all([
      pool.query('SELECT id, nome AS "Nome" FROM categoria ORDER BY id ASC'),
      pool.query('SELECT DISTINCT grupo_muscular AS "Nome" FROM exercicio WHERE flag = TRUE ORDER BY grupo_muscular ASC'),
      pool.query('SELECT DISTINCT nivel AS "Nome" FROM exercicio WHERE flag = TRUE ORDER BY nivel ASC'),
    ]);
    res.json({
      categorias: categorias.rows,
      gruposMusculares: grupos.rows.map((r) => r.Nome),
      niveis: niveis.rows.map((r) => r.Nome),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/byid/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT ${SELECT_FIELDS}
       FROM exercicio e
       LEFT JOIN categoria c ON c.id = e.id_categoria
       WHERE e.id_exercicio = $1 AND e.flag = TRUE`,
      [Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Exercício não encontrado.' });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
