import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * URL do backend (Node.js + Express + PostgreSQL), definida no arquivo .env do app:
 *   EXPO_PUBLIC_API_URL=http://192.168.0.10:3000
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/$/, '');

const CHAVE_TOKEN = 'luana.token';
// 60 s: servidores gratuitos na nuvem "dormem" e a primeira resposta pode demorar.
const TEMPO_LIMITE_MS = 60000;

// A tela de sessão registra aqui o que fazer quando o token expira (401): voltar ao login.
let aoExpirar = null;
export function registrarExpiracao(funcao) {
  aoExpirar = funcao;
}

export async function salvarToken(token) {
  await AsyncStorage.setItem(CHAVE_TOKEN, token);
}

export async function lerToken() {
  return AsyncStorage.getItem(CHAVE_TOKEN);
}

export async function apagarToken() {
  await AsyncStorage.removeItem(CHAVE_TOKEN);
}

/**
 * Faz a requisição ao backend (com o token JWT, quando existe) e devolve o campo `data`
 * do envelope { success, message, data } usado por toda a API.
 */
/** Envia a requisição com XMLHttpRequest (rede nativa do React Native, estável em emuladores). */
function enviar(url, { metodo, headers, corpo, limiteMs }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(metodo, url, true);
    xhr.timeout = limiteMs;
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.onload = () => {
      let json = null;
      try { json = JSON.parse(xhr.responseText); } catch { json = null; }
      resolve({ status: xhr.status, json });
    };
    xhr.onerror = () => reject(Object.assign(new Error('rede'), { tipo: 'rede' }));
    xhr.ontimeout = () => reject(Object.assign(new Error('tempo'), { tipo: 'tempo' }));
    xhr.send(corpo);
  });
}

export async function api(caminho, { metodo = 'GET', corpo } = {}) {
  if (!API_URL) {
    throw new Error('O endereço do servidor não foi configurado. Crie o arquivo .env com EXPO_PUBLIC_API_URL (veja o README).');
  }

  const token = await lerToken();
  let resposta;
  try {
    resposta = await enviar(`${API_URL}${caminho}`, {
      metodo,
      limiteMs: TEMPO_LIMITE_MS,
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': '1',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      corpo: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch (erro) {
    if (erro.tipo === 'tempo') {
      throw new Error(`O servidor (${API_URL}) demorou mais de ${TEMPO_LIMITE_MS / 1000}s para responder. Tente novamente.`);
    }
    throw new Error(`Sem conexão com o servidor (${API_URL}). Confira se o backend está ligado e se o celular está na mesma rede.`);
  }

  const { status, json } = resposta;
  if (status === 401 && token) {
    // sessão vencida: mesmo comportamento do sistema web (desloga e volta ao login)
    await apagarToken();
    if (aoExpirar) aoExpirar();
    throw new Error('Sua sessão expirou. Entre novamente.');
  }
  if (status < 200 || status >= 300 || !json?.success) {
    throw new Error(json?.message || `Erro ${status} ao falar com o servidor.`);
  }
  return json.data;
}
