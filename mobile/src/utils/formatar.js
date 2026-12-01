const DIAS = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
const MESES = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

// A API devolve datas como timestamp ISO ("2026-10-20T00:00:00.000Z") e horas como "08:00:00".
export function soData(valor) {
  return valor ? String(valor).slice(0, 10) : '';
}

export function soHora(valor) {
  return valor ? String(valor).slice(0, 5) : '';
}

function paraData(iso) {
  const [a, m, d] = soData(iso).split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function diaDaSemana(iso) {
  return DIAS[paraData(iso).getDay()];
}

export function dia(iso) {
  return String(paraData(iso).getDate()).padStart(2, '0');
}

export function mes(iso) {
  return MESES[paraData(iso).getMonth()];
}

export function dataBR(iso) {
  const [a, m, d] = soData(iso).split('-');
  return a ? `${d}/${m}/${a}` : '';
}

// "20/10/1990" -> "1990-10-20" (formato que a API espera)
export function brParaIso(texto) {
  const partes = String(texto).split('/');
  if (partes.length !== 3) return '';
  const [d, m, a] = partes;
  return `${a}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
}

export function hoje() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dd}`;
}

export function reais(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function iniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/);
  return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
}

export function mascararCpf(cpf) {
  const n = String(cpf || '').replace(/\D/g, '');
  return n.length === 11 ? `***.${n.slice(3, 6)}.${n.slice(6, 9)}-**` : '—';
}

export function somenteNumeros(texto) {
  return String(texto || '').replace(/\D/g, '');
}

// Máscaras simples para digitação
export function mascaraCpf(texto) {
  const n = somenteNumeros(texto).slice(0, 11);
  return n
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function mascaraData(texto) {
  const n = somenteNumeros(texto).slice(0, 8);
  return n.replace(/(\d{2})(\d)/, '$1/$2').replace(/(\d{2})(\d)/, '$1/$2');
}

export function mascaraTelefone(texto) {
  const n = somenteNumeros(texto).slice(0, 11);
  if (n.length <= 10) return n.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
  return n.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
}

export function mascaraCep(texto) {
  const n = somenteNumeros(texto).slice(0, 8);
  return n.replace(/(\d{5})(\d)/, '$1-$2');
}

// Status do banco (Agendado/Pendente/Confirmado/Cancelado/Finalizado) -> rótulo do app
export function rotuloStatus(statusApi) {
  if (statusApi === 'Agendado') return 'Aguardando';
  if (statusApi === 'Finalizado') return 'Realizado';
  return statusApi || '—';
}

// Hora digitada: "0830" -> "08:30"
export function mascaraHora(texto) {
  const n = somenteNumeros(texto).slice(0, 4);
  return n.length > 2 ? `${n.slice(0, 2)}:${n.slice(2)}` : n;
}

// "2026-12-24" -> "24/12/2026" já pronto para o campo de data
export const isoParaBR = (iso) => dataBR(iso);

// Valor digitado em reais ("1.250,50" ou "80") -> número (ou null se vazio/inválido)
export function paraNumero(texto) {
  const limpo = String(texto || '').trim().replace(/\./g, '').replace(',', '.');
  if (!limpo) return null;
  const n = Number(limpo);
  return Number.isFinite(n) ? n : null;
}

export const FORMAS_PAGAMENTO = ['Dinheiro', 'PIX', 'Cartão de Débito', 'Cartão de Crédito', 'Transferência'];

// ---- Consultas do paciente (mesmos rótulos do sistema web) ----
// Negada pela profissional: no banco é 'Cancelado' com negado = true.
export const ehNegada = (c) => !!c && c.status === 'Cancelado' && (c.negado === true || c.negado === 't');

export function rotuloConsulta(c) {
  if (ehNegada(c)) return 'Negada';
  return { Agendado: 'Aguardando aprovação', Pendente: 'Aguardando ajuste', Confirmado: 'Confirmada', Finalizado: 'Finalizada', Cancelado: 'Cancelada' }[c?.status] || c?.status || '—';
}

// "[Atendimento: Fisioterapia] texto" -> { tipo: 'Fisioterapia', texto: 'texto' }
export function separarObservacao(obs) {
  const m = String(obs || '').match(/^\[Atendimento:\s*([^\]]*)\]\s*([\s\S]*)$/);
  return m ? { tipo: m[1].trim(), texto: m[2].trim() } : { tipo: '', texto: String(obs || '').trim() };
}

export function dataHoraBR(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
