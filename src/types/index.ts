export type Perfil = 'paciente' | 'profissional';

export type TipoAtendimento = 'Fisioterapia' | 'Pilates' | 'Ambos';

export type StatusAgendamento = 'Pendente' | 'Confirmado' | 'Cancelado' | 'Realizado';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  perfil: Perfil;
}

export interface Agendamento {
  id: number;
  tipo: TipoAtendimento;
  data: string; // ISO yyyy-mm-dd
  hora: string; // HH:mm
  status: StatusAgendamento;
  paciente?: string;
  observacao?: string;
}

export interface Documento {
  id: number;
  nome: string;
  tipo: 'Exame' | 'Receita' | 'Prescrição';
  enviadoEm: string;
  avaliado: boolean;
}

export interface Pagamento {
  id: number;
  descricao: string;
  valor: number;
  forma: 'PIX' | 'Dinheiro';
  pago: boolean;
  data: string;
}

export interface PacienteResumo {
  id: number;
  nome: string;
  cpfMascarado: string;
  ultimaSessao: string;
  modalidade: TipoAtendimento;
}

/** Envelope padrão das respostas da API (backend/src/utils/helpers.ts). */
export interface RespostaApi<T> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}
