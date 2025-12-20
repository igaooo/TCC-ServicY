// Tipos para o Firebase

export interface Profissional {
  id: string;
  nome: string;
  especialidade: string;
  categoria: string;
  imagem?: string;
  avaliacao: number;
  numeroAvaliacoes: number;
  descricao?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  precoHora?: number;
  disponivel: boolean;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface Usuario {
  id: string;
  userId: string; // ID do Firebase Auth
  nome: string;
  email: string;
  tipoPessoa?: 'fisico' | 'juridico';
  cpf?: string;
  cnpj?: string;
  telefone?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  fotoPerfil?: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface SolicitacaoContato {
  id: string;
  usuarioId: string;
  profissionalId: string;
  nomeUsuario: string;
  telefoneUsuario: string;
  emailUsuario: string;
  mensagem: string;
  status: 'pendente' | 'aceita' | 'recusada' | 'concluida';
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface Avaliacao {
  id: string;
  profissionalId: string;
  usuarioId: string;
  nota: number; // 1-5
  comentario?: string;
  criadoEm: Date;
}

export interface Categoria {
  id: string;
  nome: string;
  icone: string;
  descricao?: string;
  ativa: boolean;
}

export interface Favorito {
  id: string;
  usuarioId: string;
  profissionalId: string;
  criadoEm: Date;
}

export interface Denuncia {
  id: string;
  denuncianteId: string; // ID do usuário que fez a denúncia
  denunciadoId: string; // ID do usuário/profissional denunciado
  tipoDenunciado: 'profissional' | 'cliente'; // Tipo do denunciado
  motivo: string; // Motivo da denúncia (ex: "comportamento_inadequado", "fraude", etc)
  descricao: string; // Descrição detalhada
  status: 'pendente' | 'em_analise' | 'resolvida' | 'rejeitada'; // Status da denúncia
  criadoEm: Date;
  revisadoPor?: string; // ID do admin que revisou
  revisadoEm?: Date;
  acoesTomadas?: string[]; // Ações tomadas (ex: ["suspensao_temporaria"])
  evidencias?: string[]; // URLs de imagens/evidências
}

export interface Agendamento {
  id: string;
  profissionalId: string;
  clienteId: string;
  dataHora: Date; // Data e hora do agendamento
  duracaoMinutos?: number; // Duração estimada em minutos (padrão: 60)
  servico?: string; // Tipo de serviço
  descricao?: string; // Descrição/observações do agendamento
  endereco?: string; // Endereço do serviço
  status: 'agendado' | 'confirmado' | 'cancelado' | 'concluido'; // Status do agendamento
  criadoEm: Date;
  atualizadoEm: Date;
  canceladoPor?: 'cliente' | 'profissional'; // Quem cancelou (se cancelado)
  motivoCancelamento?: string; // Motivo do cancelamento
  lembretesEnviados?: {
    cliente24h?: boolean; // Lembrete 24h antes enviado
    cliente1h?: boolean; // Lembrete 1h antes enviado
    profissional24h?: boolean;
    profissional1h?: boolean;
  };
}

export interface DisponibilidadeProfissional {
  id: string;
  profissionalId: string;
  data: Date; // Data da disponibilidade
  horaInicio: string; // Hora de início (formato HH:mm)
  horaFim: string; // Hora de fim (formato HH:mm)
  disponivel: boolean; // Se está disponível neste horário
  intervaloMinutos?: number; // Intervalo entre agendamentos (padrão: 30)
  criadoEm: Date;
  atualizadoEm: Date;
}

// Tipos para formulários
export interface FormularioLogin {
  email: string;
  password: string;
}

export interface FormularioRegistro {
  nome: string;
  email: string;
  password: string;
  confirmPassword: string;
  telefone?: string;
}

export interface FormularioPerfil {
  nome: string;
  telefone?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
}

export interface FormularioSolicitacao {
  nome: string;
  telefone: string;
  email: string;
  mensagem: string;
}

// Tipos para respostas da API
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AuthResponse {
  success: boolean;
  user?: any;
  error?: string;
}
