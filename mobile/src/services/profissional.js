// Área da profissional — rotas protegidas pelo token da Luana no sistema web.
import { api } from './api';

// ---- Perfil da profissional ----
export const meuPerfil = (id) => api(`/api/profissional/${id}`);
export const atualizarPerfil = (id, dados) => api(`/api/profissional/${id}`, { metodo: 'PUT', corpo: dados });
export const painel = (id) => api(`/api/profissional/${id}/dashboard`);

// ---- Agenda e disponibilidade ----
export const listarAgendamentos = (filtros = {}) => {
  const q = Object.entries(filtros)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
    .join('&');
  return api(`/api/agendamentos${q ? `?${q}` : ''}`);
};
export const calendario = (mes, ano) => api(`/api/agendamentos/agenda/calendario?mes=${mes}&ano=${ano}`);
export const slotsDoDia = (data) => api(`/api/agendamentos/slots?data=${data}`);
export const criarAgendamento = (dados) => api('/api/agendamentos', { metodo: 'POST', corpo: dados });
export const atualizarAgendamento = (id, dados) => api(`/api/agendamentos/${id}`, { metodo: 'PUT', corpo: dados });
export const cancelarAgendamento = (id) => api(`/api/agendamentos/${id}`, { metodo: 'DELETE' });
export const confirmarAgendamento = (id) => api(`/api/agendamentos/${id}/confirmar`, { metodo: 'POST' });
export const finalizarAgendamento = (id, dados) => api(`/api/agendamentos/${id}/finalizar`, { metodo: 'POST', corpo: dados });
export const reagendar = (dados) => api('/api/agendamentos/reagendar', { metodo: 'POST', corpo: dados });
// Horários que o paciente enxerga (gerados pelo expediente, já sem os bloqueios)
export const listarDisponibilidade = () => api('/api/agendamentos/disponibilidade');

// ---- Expediente (predefinições) e BLOQUEIOS — a agenda funciona por bloqueio ----
export const listarPredefinicoes = () => api('/api/agendamentos/predefinicoes');
export const previaPredefinicao = (dados) => api('/api/agendamentos/predefinicoes/previa', { metodo: 'POST', corpo: dados });
export const criarPredefinicao = (dados) => api('/api/agendamentos/predefinicoes', { metodo: 'POST', corpo: dados });
export const atualizarPredefinicao = (id, dados) => api(`/api/agendamentos/predefinicoes/${id}`, { metodo: 'PUT', corpo: dados });
export const ativarPredefinicao = (id, ativa) => api(`/api/agendamentos/predefinicoes/${id}/ativa`, { metodo: 'PATCH', corpo: { ativa } });
export const excluirPredefinicao = (id) => api(`/api/agendamentos/predefinicoes/${id}`, { metodo: 'DELETE' });
export const listarBloqueios = () => api('/api/agendamentos/bloqueios');
export const bloquear = (dados) => api('/api/agendamentos/bloqueios', { metodo: 'POST', corpo: dados });
export const desbloquear = (id) => api(`/api/agendamentos/bloqueios/${id}`, { metodo: 'DELETE' });
export const desbloquearPeriodo = (idLote) => api(`/api/agendamentos/bloqueios/lote/${idLote}`, { metodo: 'DELETE' });

// ---- Solicitações dos pacientes ----
export const listarSolicitacoes = () => api('/api/solicitacoes');
export const responderSolicitacao = (id, status, motivo) =>
  api(`/api/solicitacoes/${id}/responder`, { metodo: 'POST', corpo: { status, motivo } });

// ---- Pacientes (CRUD) ----
export const listarPacientes = () => api('/api/pacientes');
export const buscarPaciente = (id) => api(`/api/pacientes/${id}`);
export const criarPaciente = (dados) => api('/api/pacientes', { metodo: 'POST', corpo: dados });
export const atualizarPaciente = (id, dados) => api(`/api/pacientes/${id}`, { metodo: 'PUT', corpo: dados });
export const excluirPaciente = (id) => api(`/api/pacientes/${id}`, { metodo: 'DELETE' });
export const historicoDoPaciente = (id) => api(`/api/pacientes/${id}/historico`);

// ---- Sessões, histórico e trâmites ----
export const sessoesDoPaciente = (id) => api(`/api/sessao/paciente/${id}`);
export const listarSessoes = (mes) => api(`/api/sessao${mes ? `?mes=${mes}` : ''}`);
export const registrarSessao = (dados) => api('/api/sessao', { metodo: 'POST', corpo: dados });
export const atualizarSessao = (id, dados) => api(`/api/sessao/${id}`, { metodo: 'PUT', corpo: dados });
export const confirmarPagamentoSessao = (id, forma) =>
  api(`/api/sessao/${id}/pagamento`, { metodo: 'POST', corpo: { forma_pagamento: forma } });
export const resumoFinanceiroSessoes = (mes) => api(`/api/sessao/dashboard${mes ? `?mes=${mes}` : ''}`);
export const listarTramites = (idAgendamento) => api(`/api/tramites/agendamento/${idAgendamento}`);
// tipo: 'em_analise' | 'mais_informacoes' | 'concluido' (o paciente vê) | 'interna' (só a profissional vê)
export const criarTramite = (idAgendamento, descricao, tipo = 'interna') =>
  api(`/api/tramites/agendamento/${idAgendamento}`, { metodo: 'POST', corpo: { descricao, tipo } });

// ---- Documentos enviados pelos pacientes ----
export const documentosDoPaciente = (id) => api(`/api/documentos/paciente/${id}`);
export const documentosDoAgendamento = (id, idPaciente) =>
  api(`/api/documentos/agendamento/${id}?pacienteId=${idPaciente}`);
export const baixarDocumento = (id) => api(`/api/documentos/${id}/download`);

// ---- Financeiro (faturamento: uma cobrança por consulta) ----
export const listarFaturamentos = (mes) => api(`/api/financeiro/faturamentos${mes ? `?mes=${mes}` : ''}`);
export const definirValorFaturamento = (id, valor) => api(`/api/financeiro/faturamentos/${id}/valor`, { metodo: 'PUT', corpo: { valor } });
export const confirmarRecebimento = (id, forma_pagamento) => api(`/api/financeiro/faturamentos/${id}/recebimento`, { metodo: 'POST', corpo: { forma_pagamento } });
export const reabrirFaturamento = (id) => api(`/api/financeiro/faturamentos/${id}/reabrir`, { metodo: 'POST' });

// ---- Relatórios ----
export const financeiro = () => api('/api/financeiro');
export const relatorioPacientes = () => api('/api/relatorios/pacientes');
export const relatorioAgendamentos = (inicio, fim) =>
  api(`/api/relatorios/agendamentos?inicio=${inicio}&fim=${fim}`);
export const relatorioFinanceiro = (inicio, fim) =>
  api(`/api/relatorios/financeiro?inicio=${inicio}&fim=${fim}`);

// ---- Copiloto clínico (IA) ----
export const copilotoStatus = () => api('/api/copiloto/status');
export const copilotoConversas = () => api('/api/copiloto/conversas');
export const copilotoConversa = (id) => api(`/api/copiloto/conversas/${id}`);
export const copilotoEnviar = (texto, idConversa) =>
  api(idConversa ? `/api/copiloto/conversas/${idConversa}/mensagens` : '/api/copiloto/conversas/mensagens', {
    metodo: 'POST',
    corpo: { texto },
  });
export const copilotoResposta = (idConversa, idMensagem) =>
  api(`/api/copiloto/conversas/${idConversa}/mensagens/${idMensagem}/ia`, { metodo: 'POST' });
export const copilotoExcluir = (id) => api(`/api/copiloto/conversas/${id}`, { metodo: 'DELETE' });

// ---- Financeiro (tabela financeiro, a mesma usada pelo painel web) ----
export const financeiroReceitas = () => api('/api/financeiro/receitas');
export const financeiroPendentes = () => api('/api/financeiro/despesas');
export const financeiroSaldo = () => api('/api/financeiro/saldo');

export const copilotoAtendimento = (idPaciente) => api(`/api/copiloto/pacientes/${idPaciente}/atendimento`, { metodo: 'POST' });
export const copilotoPlano = (idPaciente) => api(`/api/copiloto/pacientes/${idPaciente}/plano`);
export const copilotoGerarPlano = (idPaciente, anotacoes) =>
  api(`/api/copiloto/pacientes/${idPaciente}/plano`, { metodo: 'POST', corpo: { anotacoes } });
export const copilotoLaudo = (idAgendamento) => api(`/api/copiloto/agendamentos/${idAgendamento}/laudo`);

// ---- Perfil protegido: dados completos só depois de confirmar a senha ----
export const desbloquearPerfil = (id, senha) => api(`/api/profissional/${id}/desbloquear`, { metodo: 'POST', corpo: { senha } });
export const revelarCpf = (id, senha) => api(`/api/profissional/${id}/cpf`, { metodo: 'POST', corpo: { senha } });
export const excluirConta = (id, motivo, senha) => api(`/api/profissional/${id}`, { metodo: 'DELETE', corpo: { motivo, senha } });
export const revelarCpfPaciente = (idPaciente, senha) => api(`/api/pacientes/${idPaciente}/cpf`, { metodo: 'POST', corpo: { senha } });

// ---- Documentos do atendimento (IA lê os anexos do paciente) ----
export const copilotoDocumentos = (idAgendamento) => api(`/api/copiloto/agendamentos/${idAgendamento}/documentos`);
export const copilotoDocumento = (idAgendamento, idDoc) => api(`/api/copiloto/agendamentos/${idAgendamento}/documentos/${idDoc}`);
export const copilotoAnaliseAtendimento = (idAgendamento) => api(`/api/copiloto/agendamentos/${idAgendamento}/atendimento`, { metodo: 'POST' });
