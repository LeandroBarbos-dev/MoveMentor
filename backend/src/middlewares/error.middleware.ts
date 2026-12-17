import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Dados inválidos.',
      details: err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    });
    return;
  }

  if (err?.code === '23505') {
    res.status(409).json({ error: 'Registro duplicado.' });
    return;
  }

  if (err?.code === '23503') {
    res.status(400).json({ error: 'Referência inválida (chave estrangeira não encontrada).' });
    return;
  }

  console.error('[API Error]', err);
  res.status(err?.status || 500).json({
    error: err?.message || 'Erro interno no servidor.',
  });
}
