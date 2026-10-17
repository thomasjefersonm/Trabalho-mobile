import * as SecureStore from 'expo-secure-store';

import type { RespostaApi } from '@/types';

/**
 * URL da API do sistema Luana Damazio (Node.js + Express), a mesma usada pelo sistema web.
 * Configure em um arquivo .env na raiz:  EXPO_PUBLIC_API_URL=https://sua-api.exemplo.com
 * Sem ela, o app roda em modo demonstração com os dados de src/data/mock.ts.
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? '';
export const modoDemo = API_URL === '';

const CHAVE_TOKEN = 'luana.token';

export async function salvarToken(token: string) {
  await SecureStore.setItemAsync(CHAVE_TOKEN, token);
}

export async function lerToken() {
  return SecureStore.getItemAsync(CHAVE_TOKEN);
}

export async function apagarToken() {
  await SecureStore.deleteItemAsync(CHAVE_TOKEN);
}

export class ErroApi extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/** Faz uma requisição autenticada (Bearer JWT) e devolve o campo `data` da resposta. */
export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const token = await lerToken();
  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opcoes.headers,
    },
  });

  const corpo = (await resposta.json().catch(() => null)) as RespostaApi<T> | null;
  if (!resposta.ok || !corpo?.success) {
    throw new ErroApi(corpo?.message ?? 'Não foi possível falar com o servidor.', resposta.status);
  }
  return corpo.data as T;
}
