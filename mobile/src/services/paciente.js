// Área do paciente — rotas /api/paciente/* do backend.
import { api } from './api';

const base = '/api/paciente';

// ---- Perfil protegido (dados completos só depois de confirmar a senha) ----
export const meuPerfil = () => api(`${base}/me`);
export const desbloquearPerfil = (senha) => api(`${base}/me/desbloquear`, { metodo: 'POST', corpo: { senha } });
export const atualizarPerfil = (dados) => api(`${base}/me`, { metodo: 'PUT', corpo: dados });
export const excluirConta = (motivo, senha) => api(`${base}/me`, { metodo: 'DELETE', corpo: { motivo, senha } });
export const revelarCpf = (senha) => api(`${base}/me/cpf`, { metodo: 'POST', corpo: { senha } });

// ---- Agenda ----
export const disponibilidade = () => api(`${base}/disponibilidade`);
export const listarAgendamentos = () => api(`${base}/agendamentos`);
export const criarAgendamento = (dados) => api(`${base}/agendamentos`, { metodo: 'POST', corpo: dados });
export const reenviarSolicitacao = (id, observacoes) =>
  api(`${base}/agendamentos/${id}/reenviar`, { metodo: 'PUT', corpo: { observacoes } });
export const encerrarNegada = (id) => api(`${base}/agendamentos/${id}/encerrar-negada`, { metodo: 'POST' });
export const cancelarAgendamento = (id) => api(`${base}/agendamentos/${id}`, { metodo: 'DELETE' });

// ---- Atendimento (mensagens trocadas com a profissional) ----
export const tramites = () => api(`${base}/tramites`);
export const responderAtendimento = (idAgendamento, descricao) =>
  api(`${base}/agendamentos/${idAgendamento}/tramites`, { metodo: 'POST', corpo: { descricao } });

export const historico = () => api(`${base}/historico`);
export const sessoes = () => api(`${base}/sessoes`);
export const financeiro = () => api(`${base}/financeiro`);
export const faturamentos = () => api(`${base}/faturamentos`);
export const clinica = () => api(`${base}/clinica`);

export const listarDocumentos = () => api(`${base}/documentos`);
export const enviarDocumento = (doc) => api(`${base}/documentos`, { metodo: 'POST', corpo: doc });
export const excluirDocumento = (id) => api(`${base}/documentos/${id}`, { metodo: 'DELETE' });
export const baixarDocumento = (id) => api(`/api/documentos/${id}/download`);
