import AsyncStorage from '@react-native-async-storage/async-storage';

import { api, apagarToken, salvarToken } from './api';

const CHAVE_USUARIO = 'luana.usuario';

// A API devolve { paciente: {...}, token } ou { profissional: {...}, token }
function montarUsuario(dados, perfil) {
  const pessoa = dados[perfil];
  return { id: pessoa.id, nome: pessoa.nome, email: pessoa.email, perfil };
}

async function guardarSessao(dados, perfil) {
  await salvarToken(dados.token);
  const usuario = montarUsuario(dados, perfil);
  await AsyncStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  return usuario;
}

export async function entrar(email, senha, perfil) {
  const caminho = perfil === 'paciente' ? '/api/paciente/auth/login' : '/api/auth/login';
  const dados = await api(caminho, { metodo: 'POST', corpo: { email: email.trim(), senha } });
  return guardarSessao(dados, perfil);
}

// Cadastro (mesmos formulários do sistema web): paciente ou profissional
export async function cadastrar(form, perfil = 'paciente') {
  const caminho = perfil === 'paciente' ? '/api/paciente/auth/register' : '/api/auth/register';
  const dados = await api(caminho, { metodo: 'POST', corpo: form });
  return guardarSessao(dados, perfil);
}

// Recuperação de senha
export async function pedirRecuperacao(email, perfil) {
  const caminho = perfil === 'paciente' ? '/api/paciente/auth/recuperar-senha' : '/api/auth/forgot-password';
  return api(caminho, { metodo: 'POST', corpo: { email: email.trim() } });
}

export async function redefinirSenha(token, novaSenha, perfil) {
  const caminho = perfil === 'paciente' ? '/api/paciente/auth/redefinir-senha' : '/api/auth/reset-password';
  return api(caminho, { metodo: 'POST', corpo: { token: token.trim(), novaSenha } });
}

// Restaura a sessão salva ao abrir o app
export async function restaurar() {
  const texto = await AsyncStorage.getItem(CHAVE_USUARIO);
  return texto ? JSON.parse(texto) : null;
}

export async function sair() {
  await apagarToken();
  await AsyncStorage.removeItem(CHAVE_USUARIO);
}
