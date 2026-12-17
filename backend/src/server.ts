import { createApp } from './app';
import { env } from './config/env';
import { testDatabaseConnection } from './config/db';

async function bootstrap() {
  const app = createApp();

  try {
    const connected = await testDatabaseConnection();
    if (connected) {
      console.log('[DB] Conectado ao PostgreSQL com sucesso.');
    }
  } catch (err) {
    console.error('[DB] Falha ao conectar ao PostgreSQL:', (err as Error).message);
  }

  app.listen(env.port, () => {
    console.log(`[API] MoveMentor API rodando em http://localhost:${env.port}`);
  });
}

bootstrap();
