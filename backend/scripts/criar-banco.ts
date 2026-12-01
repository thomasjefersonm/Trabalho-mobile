// Cria as tabelas no banco apontado por DATABASE_URL (sem nenhum dado).
// Uso: npm run banco
// Pode rodar mais de uma vez: se as tabelas já existem, não faz nada.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import pool from '../src/config/database.js';
import { runMigrations } from '../src/config/migrations.js';

try {
  const existe = await pool.query("SELECT to_regclass('public.paciente') AS t");
  if (existe.rows[0].t) {
    console.log('✓ Tabelas base já existem. Aplicando apenas as atualizações...');
  } else {
    const sql = fs.readFileSync(path.resolve(process.cwd(), '../database/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('✓ Tabelas base criadas (vazias).');
  }
  await runMigrations();
  console.log('✓ Banco pronto. Agora é só iniciar o servidor: npm run dev');
} catch (err) {
  console.error('✗ Falha ao preparar o banco:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
