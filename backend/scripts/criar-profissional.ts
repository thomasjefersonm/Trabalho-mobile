// Cria a conta da profissional diretamente no banco (alternativa ao "Criar conta" do app).
// Uso: npm run criar-profissional -- "Nome Completo" 12345678909 email@exemplo.com SenhaForte123
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import pool from '../src/config/database.js';

const [nome, cpfBruto, email, senha] = process.argv.slice(2);
const cpf = (cpfBruto ?? '').replace(/\D/g, '');

function cpfValido(c: string): boolean {
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const t of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < t; i++) soma += Number(c[i]) * (t + 1 - i);
    if (((soma * 10) % 11) % 10 !== Number(c[t])) return false;
  }
  return true;
}

if (!nome || !email || !senha || !cpfValido(cpf) || senha.length < 8 || !/[A-Za-z]/.test(senha) || !/\d/.test(senha)) {
  console.error('Uso: npm run criar-profissional -- "Nome Completo" <CPF válido> <email> <senha (8+, letras e números)>');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(senha, 12);
  await pool.query(
    'INSERT INTO profissional (nome, cpf, nascimento, email, telefone, senha) VALUES ($1,$2,$3,$4,$5,$6)',
    [nome.trim(), cpf, '1990-01-01', email.trim().toLowerCase(), '00000000000', hash]
  );
  console.log(`✓ Profissional criada: ${email}. Altere nascimento/telefone depois em "Meu perfil".`);
} catch (err) {
  console.error('✗ Não foi possível criar:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
