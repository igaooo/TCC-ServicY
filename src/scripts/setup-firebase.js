#!/usr/bin/env node

/**
 * Script para configurar o Firebase no projeto ServicY
 * Execute: node scripts/setup-firebase.js
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('Configuração do Firebase - ServicY\n');

console.log('Este script irá te ajudar a configurar o Firebase.');
console.log('Certifique-se de ter criado um projeto no Firebase Console primeiro.\n');

const questions = [
  {
    key: 'apiKey',
    question: 'Digite sua API Key do Firebase: ',
    validate: (value) => value.startsWith('AIza') && value.length > 20
  },
  {
    key: 'authDomain',
    question: 'Digite seu Auth Domain (ex: projeto-id.firebaseapp.com): ',
    validate: (value) => value.includes('.firebaseapp.com')
  },
  {
    key: 'projectId',
    question: 'Digite seu Project ID: ',
    validate: (value) => value.length > 3
  },
  {
    key: 'storageBucket',
    question: 'Digite seu Storage Bucket (ex: projeto-id.appspot.com): ',
    validate: (value) => value.includes('.appspot.com')
  },
  {
    key: 'messagingSenderId',
    question: 'Digite seu Messaging Sender ID: ',
    validate: (value) => /^\d+$/.test(value)
  },
  {
    key: 'appId',
    question: 'Digite seu App ID: ',
    validate: (value) => value.startsWith('1:') && value.includes(':web:')
  }
];

const config = {};

function askQuestion(index) {
  if (index >= questions.length) {
    generateConfigFile();
    return;
  }

  const question = questions[index];
  
  rl.question(question.question, (answer) => {
    if (question.validate(answer.trim())) {
      config[question.key] = answer.trim();
      askQuestion(index + 1);
    } else {
      console.log('Valor inválido. Tente novamente.\n');
      askQuestion(index);
    }
  });
}

function generateConfigFile() {
  const configContent = `// Arquivo de configuração de ambiente
// IMPORTANTE: Este arquivo deve ser adicionado ao .gitignore para segurança

export const FIREBASE_CONFIG = {
  // Credenciais do seu projeto Firebase
  apiKey: "${config.apiKey}",
  authDomain: "${config.authDomain}",
  projectId: "${config.projectId}",
  storageBucket: "${config.storageBucket}",
  messagingSenderId: "${config.messagingSenderId}",
  appId: "${config.appId}"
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
`;

  const configPath = path.join(__dirname, '..', 'config', 'environment.ts');
  
  try {
    fs.writeFileSync(configPath, configContent);
    console.log('\nArquivo de configuração criado com sucesso!');
    console.log('Localização: config/environment.ts');
    console.log('\nPróximos passos:');
    console.log('1. Reinicie o Expo Go');
    console.log('2. Execute: npx expo start --clear');
    console.log('3. Teste o registro novamente');
    console.log('\nLembre-se: Este arquivo está protegido pelo .gitignore');
  } catch (error) {
    console.error('Erro ao criar arquivo:', error.message);
  }
  
  rl.close();
}

// Verificar se o arquivo já existe
const configPath = path.join(__dirname, '..', 'config', 'environment.ts');
if (fs.existsSync(configPath)) {
  rl.question('O arquivo config/environment.ts já existe. Deseja sobrescrever? (s/n): ', (answer) => {
    if (answer.toLowerCase() === 's' || answer.toLowerCase() === 'sim') {
      askQuestion(0);
    } else {
      console.log('Configuração cancelada.');
      rl.close();
    }
  });
} else {
  askQuestion(0);
}
