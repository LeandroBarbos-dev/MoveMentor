import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { pool } from '../config/db';
import { env } from '../config/env';
import { requireAuth, AuthRequest } from '../middlewares/auth.middleware';

const router = Router();

const registerSchema = z.object({
  Nome: z.string().trim().min(2, 'Nome muito curto'),
  Email: z.string().trim().email('Email inválido').toLowerCase(),
  Senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  DataNascimento: z.string().min(8, 'Data de nascimento inválida'),
  Genero: z.enum(['Masculino', 'Feminino', 'Outro']),
});

const loginSchema = z.object({
  Email: z.string().trim().email('Email inválido').toLowerCase(),
  Senha: z.string().min(1, 'Senha obrigatória'),
});

function signToken(idUsuario: number, email: string): string {
  return jwt.sign({ sub: idUsuario, email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await pool.query('SELECT id_usuario FROM usuario WHERE email = $1', [data.Email]);
    if (existing.rows.length > 0) {
      res.status(409).json({ error: 'E-mail já está em uso.' });
      return;
    }

    const senhaHash = await bcrypt.hash(data.Senha, 10);
    const result = await pool.query(
      `INSERT INTO usuario (nome, email, senha, data_nascimento, genero, flag)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email",
                 TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
                 genero AS "Genero"`,
      [data.Nome, data.Email, senhaHash, data.DataNascimento, data.Genero]
    );

    const usuario = result.rows[0];
    const token = signToken(usuario.IDUsuario, usuario.Email);
    res.status(201).json({ token, usuario });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = loginSchema.parse(req.body);
    const result = await pool.query(
      `SELECT id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email", senha,
              TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
              genero AS "Genero"
       FROM usuario
       WHERE email = $1 AND flag = TRUE`,
      [data.Email]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Email ou senha inválidos.' });
      return;
    }

    const row = result.rows[0];
    const valid = await bcrypt.compare(data.Senha, row.senha);
    if (!valid) {
      res.status(401).json({ error: 'Email ou senha inválidos.' });
      return;
    }

    const { senha: _removed, ...usuario } = row;
    const token = signToken(usuario.IDUsuario, usuario.Email);
    res.json({ token, usuario });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const result = await pool.query(
      `SELECT id_usuario AS "IDUsuario", nome AS "Nome", email AS "Email",
              TO_CHAR(data_nascimento, 'YYYY-MM-DD') AS "DataNascimento",
              genero AS "Genero"
       FROM usuario
       WHERE id_usuario = $1 AND flag = TRUE`,
      [req.userId]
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

export default router;
