// Arquivo de exemplo de configuração de ambiente
// COPIE este arquivo para config/environment.ts e substitua pelos valores reais

export const FIREBASE_CONFIG = {
  // Substitua pelos valores do seu projeto Firebase Console
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "seu-projeto-id.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
};

// Configurações do app
export const APP_CONFIG = {
  nome: "ServicY",
  versao: "1.0.0",
  ambiente: __DEV__ ? "development" : "production"
};

// Configurações do Firestore
export const FIRESTORE_CONFIG = {
  colecoes: {
    PROFISSIONAIS: "profissionais",
    USUARIOS: "usuarios",
    SOLICITACOES: "solicitacoes",
    AVALIACOES: "avaliacoes"
    // Nota: 'categorias' não é uma coleção, é um campo objeto dentro dos documentos de 'avaliacoes'
  }
};
