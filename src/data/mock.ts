// Dados de demonstração — os mesmos usados no protótipo do Figma.
import type { Agendamento, Documento, PacienteResumo, Pagamento } from '@/types';

export const consultasPaciente: Agendamento[] = [
  { id: 1, tipo: 'Pilates', data: '2026-10-20', hora: '08:00', status: 'Confirmado' },
  { id: 2, tipo: 'Fisioterapia', data: '2026-10-24', hora: '14:00', status: 'Pendente' },
  { id: 3, tipo: 'Fisioterapia', data: '2026-10-10', hora: '15:30', status: 'Realizado' },
];

export const horariosDisponiveis = ['08:00', '09:00', '10:30', '14:00', '15:30', '17:00'];

export const datasDisponiveis = ['2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24'];

export const documentos: Documento[] = [
  { id: 1, nome: 'Ressonância lombar.pdf', tipo: 'Exame', enviadoEm: '2026-10-08', avaliado: true },
  { id: 2, nome: 'Receita ortopedista.jpg', tipo: 'Receita', enviadoEm: '2026-10-02', avaliado: true },
  { id: 3, nome: 'Raio-X joelho.pdf', tipo: 'Exame', enviadoEm: '2026-10-15', avaliado: false },
];

export const prescricao = [
  { exercicio: 'Ponte glútea', series: '3 × 12' },
  { exercicio: 'Alongamento do piriforme', series: '3 × 30 s' },
  { exercicio: 'Prancha ventral', series: '3 × 20 s' },
];

export const pagamentos: Pagamento[] = [
  { id: 1, descricao: 'Fisioterapia · 24 out', valor: 150, forma: 'PIX', pago: false, data: '2026-10-24' },
  { id: 2, descricao: 'Pilates · pacote 8 sessões', valor: 480, forma: 'PIX', pago: true, data: '2026-10-01' },
  { id: 3, descricao: 'Avaliação fisioterapêutica', valor: 150, forma: 'Dinheiro', pago: true, data: '2026-09-26' },
];

export const agendaHoje: Agendamento[] = [
  { id: 11, paciente: 'Mariana Souza', tipo: 'Pilates', data: '2026-10-17', hora: '08:00', status: 'Realizado' },
  { id: 12, paciente: 'Carlos Mendes', tipo: 'Fisioterapia', data: '2026-10-17', hora: '09:00', status: 'Realizado' },
  { id: 13, paciente: 'Ana Beatriz Lima', tipo: 'Fisioterapia', data: '2026-10-17', hora: '10:30', status: 'Confirmado' },
  { id: 14, paciente: 'Roberto Alves', tipo: 'Pilates', data: '2026-10-17', hora: '14:00', status: 'Confirmado' },
  { id: 15, paciente: 'Juliana Prado', tipo: 'Fisioterapia', data: '2026-10-17', hora: '16:00', status: 'Pendente' },
];

export const solicitacoes: Agendamento[] = [
  { id: 21, paciente: 'Juliana Prado', tipo: 'Fisioterapia', data: '2026-10-17', hora: '16:00', status: 'Pendente', observacao: 'Dor no ombro direito ao levantar o braço há 2 semanas.' },
  { id: 22, paciente: 'Felipe Rocha', tipo: 'Pilates', data: '2026-10-20', hora: '09:00', status: 'Pendente', observacao: 'Quero começar Pilates para melhorar a postura.' },
  { id: 23, paciente: 'Laura Costa', tipo: 'Ambos', data: '2026-10-21', hora: '14:00', status: 'Pendente', observacao: 'Pós-operatório de joelho (LCA), liberada pelo ortopedista.' },
];

export const pacientes: PacienteResumo[] = [
  { id: 1, nome: 'Mariana Souza', cpfMascarado: '***.452.889-**', ultimaSessao: 'hoje', modalidade: 'Pilates' },
  { id: 2, nome: 'Ana Beatriz Lima', cpfMascarado: '***.118.307-**', ultimaSessao: '10 out', modalidade: 'Fisioterapia' },
  { id: 3, nome: 'Carlos Mendes', cpfMascarado: '***.903.214-**', ultimaSessao: 'hoje', modalidade: 'Fisioterapia' },
  { id: 4, nome: 'Juliana Prado', cpfMascarado: '***.760.145-**', ultimaSessao: 'primeira consulta', modalidade: 'Fisioterapia' },
  { id: 5, nome: 'Roberto Alves', cpfMascarado: '***.331.672-**', ultimaSessao: '14 out', modalidade: 'Pilates' },
  { id: 6, nome: 'Laura Costa', cpfMascarado: '***.284.590-**', ultimaSessao: 'primeira consulta', modalidade: 'Ambos' },
];
