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
