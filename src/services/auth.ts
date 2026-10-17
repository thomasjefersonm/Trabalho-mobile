import type { Perfil, Usuario } from '@/types';

import { api, apagarToken, modoDemo, salvarToken } from './api';

type RespostaLogin =
  | { paciente: { id: number; nome: string; email: string }; token: string }
  | { profissional: { id: number; nome: string; email: string }; token: string };

/**
 * Login nos mesmos endpoints do sistema web:
 *  - paciente:     POST /api/paciente/auth/login
 *  - profissional: POST /api/auth/login
 */
export async function entrar(email: string, senha: string, perfil: Perfil): Promise<Usuario> {
  if (modoDemo) {
    return perfil === 'paciente'
      ? { id: 1, nome: 'Mariana Souza', email, perfil }
      : { id: 1, nome: 'Luana Damazio', email, perfil };
  }

  const rota = perfil === 'paciente' ? '/api/paciente/auth/login' : '/api/auth/login';
  const dados = await api<RespostaLogin>(rota, {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  });
  await salvarToken(dados.token);
  const pessoa = 'paciente' in dados ? dados.paciente : dados.profissional;
  return { ...pessoa, perfil };
}

export async function sair() {
  await apagarToken();
}
