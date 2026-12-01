// Regras de validação do app — as mesmas do sistema web / backend.
// Cada função devolve uma mensagem de erro (texto) ou null quando está tudo certo.
import { somenteNumeros } from './formatar';

export function validarNome(valor, rotulo = 'Nome') {
  const nome = String(valor || '').replace(/\s+/g, ' ').trim();
  if (nome.length < 3) return `${rotulo} deve ter pelo menos 3 letras.`;
  if (nome.length > 100) return `${rotulo} pode ter no máximo 100 caracteres.`;
  if (!/^[\p{L}][\p{L}' .-]*$/u.test(nome)) return `${rotulo} deve ter apenas letras.`;
  return null;
}

// Mantém só letras/espaço/apóstrofo/ponto/hífen enquanto digita (campo de nome)
export function limparNome(texto) {
  return String(texto || '').replace(/[^\p{L}' .-]/gu, '').slice(0, 100);
}

export function validarEmail(valor) {
  const email = String(valor || '').trim();
  if (email.length < 5) return 'Informe o e-mail.';
  if (email.length > 120) return 'O e-mail pode ter no máximo 120 caracteres.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'E-mail inválido.';
  return null;
}

export function cpfValido(valor) {
  const c = somenteNumeros(valor);
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (const tam of [9, 10]) {
    let soma = 0;
    for (let i = 0; i < tam; i++) soma += Number(c[i]) * (tam + 1 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10) resto = 0;
    if (resto !== Number(c[tam])) return false;
  }
  return true;
}

export function validarCpf(valor) {
  if (somenteNumeros(valor).length !== 11) return 'O CPF precisa ter 11 números.';
  if (!cpfValido(valor)) return 'CPF inválido. Confira os números.';
  return null;
}

// Data real do calendário em dd/mm/aaaa. `tipo`: 'nascimento' (passado) ou 'futura' (hoje em diante)
export function validarDataBR(valor, tipo = 'nascimento') {
  const texto = String(valor || '');
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(texto)) return 'Informe a data no formato dd/mm/aaaa.';
  const [d, m, a] = texto.split('/').map(Number);
  const data = new Date(a, m - 1, d);
  if (data.getFullYear() !== a || data.getMonth() !== m - 1 || data.getDate() !== d) return 'Essa data não existe no calendário.';
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  if (tipo === 'nascimento') {
    if (a < 1900) return 'Ano de nascimento inválido.';
    if (data > hoje) return 'A data de nascimento não pode ser no futuro.';
  }
  if (tipo === 'futura' && data < hoje) return 'Escolha uma data de hoje em diante.';
  if (tipo === 'qualquer' && a < 2000) return 'Ano inválido.';
  return null;
}

export function validarTelefone(valor) {
  const n = somenteNumeros(valor);
  if (n.length < 10 || n.length > 11) return 'Telefone deve ter DDD e 8 ou 9 dígitos.';
  return null;
}

export function validarCep(valor, obrigatorio = false) {
  const n = somenteNumeros(valor);
  if (!n) return obrigatorio ? 'Informe o CEP.' : null;
  return n.length === 8 ? null : 'O CEP precisa ter 8 números.';
}

export function validarUf(valor) {
  const uf = String(valor || '').trim();
  if (!uf) return null;
  return /^[A-Za-z]{2}$/.test(uf) ? null : 'UF inválida (use 2 letras, ex.: SC).';
}

// Tamanhos máximos dos campos de endereço (iguais aos do banco)
export const LIMITES = { logradouro: 120, numero: 10, bairro: 80, complemento: 120, cidade: 80, estado: 2, mensagem: 2000 };

export function validarEndereco(f) {
  return (
    validarCep(f.cep) ||
    validarUf(f.estado) ||
    (String(f.logradouro || '').length > LIMITES.logradouro && 'O logradouro pode ter no máximo 120 caracteres.') ||
    (String(f.numero || '').length > LIMITES.numero && 'O número pode ter no máximo 10 caracteres.') ||
    (String(f.bairro || '').length > LIMITES.bairro && 'O bairro pode ter no máximo 80 caracteres.') ||
    (String(f.complemento || '').length > LIMITES.complemento && 'O complemento pode ter no máximo 120 caracteres.') ||
    (String(f.cidade || '').length > LIMITES.cidade && 'A cidade pode ter no máximo 80 caracteres.') ||
    null
  );
}

// Política de senha do backend: 8 a 72 caracteres, com letra e número
export function validarSenha(valor) {
  const s = String(valor || '');
  if (s.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (s.length > 72) return 'A senha pode ter no máximo 72 caracteres.';
  if (!/[A-Za-zÀ-ÿ]/.test(s) || !/\d/.test(s)) return 'A senha deve ter letras e números.';
  return null;
}

export function validarHora(valor) {
  const m = /^(\d{2}):(\d{2})$/.exec(String(valor || ''));
  if (!m) return 'Informe a hora no formato hh:mm.';
  if (Number(m[1]) > 23 || Number(m[2]) > 59) return 'Hora inválida.';
  return null;
}
