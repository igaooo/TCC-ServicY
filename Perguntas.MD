# 📋 Perguntas Possíveis da Banca Examinadora - ServicY

Este documento contém perguntas que a banca examinadora pode fazer durante a apresentação do TCC, com as respostas detalhadas e localizações exatas no código.

---

## 🏗️ ARQUITETURA E ESTRUTURA DO PROJETO

### 1. **Qual é a arquitetura do projeto? Como está organizado?**

**Resposta:**
O projeto utiliza uma arquitetura baseada em React Native com Expo, seguindo o padrão de navegação por arquivos (file-based routing) do Expo Router. A estrutura é organizada em:

- **Frontend**: React Native + TypeScript + Expo
- **Backend**: Firebase (BaaS - Backend as a Service)
- **Banco de Dados**: Cloud Firestore (NoSQL)
- **Autenticação**: Firebase Authentication

**Localização:**

- Estrutura geral: `README.md` (linhas 252-272)
- Layout principal: `app/_layout.tsx` (linhas 1-43)
- Provider do Firebase: `config/FirebaseProvider.tsx` (linhas 1-200)

---

### 2. **Como funciona a inicialização do Firebase? Onde está configurado?**

**Resposta:**
O Firebase é inicializado através de um Context Provider que encapsula toda a aplicação. A inicialização acontece de forma assíncrona com retry automático e tratamento de erros.

**Localização:**

- Configuração: `config/environment.ts` (linhas 4-12)
- Inicialização: `config/FirebaseProvider.tsx` (linhas 144-268)
- Conexão Firestore: `config/FirebaseProvider.tsx` (linhas 174-210)
- Conexão Auth: `config/FirebaseProvider.tsx` (linhas 212-250)

**Detalhes importantes:**

- Retry automático com até 3 tentativas (linha 133)
- Delay progressivo entre tentativas (linha 148)
- Suporte para React Native com `experimentalAutoDetectLongPolling` (linha 184)

---

### 3. **Como os dados são organizados no banco de dados? Quais são as coleções?**

**Resposta:**
O Firestore utiliza uma estrutura de coleções e documentos. As principais coleções são:

1. **`usuarios/`** - Perfis de clientes
2. **`profissionais/`** - Perfis de prestadores de serviços
3. **`solicitacoes/`** - Solicitações de contato
4. **`avaliacoes/`** - Sistema de avaliações
5. **`categorias/`** - Categorias de serviços

**Localização:**

- Documentação: `README.md` (linhas 91-121)
- Configuração: `config/environment.ts` (linhas 22-30)

---

## 🔐 AUTENTICAÇÃO E SEGURANÇA

### 4. **Como funciona o sistema de autenticação? Onde está implementado?**

**Resposta:**
O sistema de autenticação utiliza Firebase Authentication com email e senha. A lógica está encapsulada no hook `useAuth()` que gerencia login, registro e logout.

**Localização:**

- Hook de autenticação: `hooks/useFirebase.ts` (linhas 77-260)
- Função de login: `hooks/useFirebase.ts` (linhas 161-178)
- Função de registro: `hooks/useFirebase.ts` (linhas 192-218)
- Função de logout: `hooks/useFirebase.ts` (linhas 226-242)
- Listener de estado: `hooks/useFirebase.ts` (linhas 96-156)

**Funcionalidades:**

- Monitoramento em tempo real do estado de autenticação
- Timeout de segurança para evitar loading infinito (linha 108)
- Tratamento de erros com mensagens específicas

---

### 5. **Como são implementadas as regras de segurança do Firestore?**

**Resposta:**
As regras de segurança são definidas no arquivo `firestore.rules` e controlam quem pode ler, criar, atualizar e deletar documentos em cada coleção.

**Localização:**

- Arquivo completo: `firestore.rules` (linhas 1-92)

**Principais regras:**

- **Usuários**: Apenas o próprio usuário pode ler/escrever seus dados (linhas 16-28)
- **Profissionais**: Públicos para leitura, qualquer autenticado pode criar (linhas 31-40)
- **Solicitações**: Usuários podem ler suas próprias solicitações ou as do profissional (linhas 49-67)
- **Avaliações**: Públicas para leitura, qualquer autenticado pode criar (linhas 70-79)

---

### 6. **Como funciona a validação de CPF e CNPJ no cadastro?**

**Resposta:**
A validação de CPF e CNPJ é implementada com algoritmos que verificam os dígitos verificadores, garantindo que os documentos sejam válidos antes de salvar no banco.

**Localização:**

- Validação de CPF: `app/RegisterScreen.tsx` (linhas 110-142)
- Validação de CNPJ: `app/RegisterScreen.tsx` (linhas 172-211)
- Uso no cadastro: `app/RegisterScreen.tsx` (linhas 275-294)

**Características:**

- Verifica dígitos verificadores
- Rejeita CPFs/CNPJs com todos os dígitos iguais
- Remove formatação antes de validar

---

## 💾 BANCO DE DADOS E OPERAÇÕES CRUD

### 7. **Onde e como os dados do cadastro são salvos no banco de dados?**

**Resposta:**
O cadastro acontece em duas etapas:

1. Criação do usuário no Firebase Authentication
2. Criação do perfil no Firestore na coleção `usuarios`

**Localização:**

- Processo de cadastro: `app/RegisterScreen.tsx` (linhas 255-357)
- Preparação dos dados: `app/RegisterScreen.tsx` (linhas 322-337)
- Função que salva: `hooks/useFirebase.ts` (linhas 591-608)
- Operação no Firestore: `hooks/useFirebase.ts` (linha 598 - `setDoc`)

**Fluxo:**

```
RegisterScreen.handleRegister()
  → useAuth().register() [Firebase Auth]
  → useUsuarios().criarPerfilUsuario()
  → setDoc(doc(db, 'usuarios', userId), dados)
```

---

### 8. **Como funciona o sistema de avaliações? Onde está implementado?**

**Resposta:**
O sistema de avaliações permite que usuários avaliem profissionais em diferentes categorias (Qualidade, Preço, Pontualidade, Trato Pessoal). As avaliações são salvas no Firestore e a média é calculada automaticamente.

**Localização:**

- Hook de avaliações: `hooks/useFirebase.ts` (linhas 1085-1236)
- Criar avaliação: `hooks/useFirebase.ts` (linhas 1114-1190)
- Buscar avaliações: `hooks/useFirebase.ts` (linhas 1197-1236)
- Interface TypeScript: `types/firebase.ts` (linhas 53-60)
- Exibição: `app/ContactRequestScreen.tsx` (linhas 342-382)
- Criação: `app/HistoryScreen.tsx` (linhas 528-592)

**Funcionalidades:**

- Calcula média automática das categorias (linhas 1156-1158)
- Atualiza média do profissional automaticamente (linhas 1163-1184)
- Ordena avaliações por data (mais recente primeiro) (linhas 1212-1217)

---

### 9. **Como são buscados os profissionais no banco de dados?**

**Resposta:**
A busca de profissionais utiliza queries do Firestore com filtros por categoria, cidade e disponibilidade. Os resultados são ordenados por avaliação.

**Localização:**

- Função de busca: `hooks/useFirebase.ts` (linhas 317-388)
- Query do Firestore: `hooks/useFirebase.ts` (linhas 339-365)
- Uso na tela principal: `app/HomeScreen.tsx` (linha 33)

**Características:**

- Filtro por categoria (linha 341)
- Filtro por cidade (linha 342)
- Filtro por disponibilidade (linha 343)
- Ordenação por avaliação (linha 344)
- Limite de resultados (linha 345)

---

## 🔍 FUNCIONALIDADES PRINCIPAIS

### 10. **Como funciona o sistema de solicitações de contato?**

**Resposta:**
O sistema permite que usuários solicitem contato com profissionais. As solicitações são salvas no Firestore com status "pendente" e podem ser atualizadas pelo profissional.

**Localização:**

- Criação: `app/ContactRequestScreen.tsx` (linhas 201-274)
- Hook: `hooks/useFirebase.ts` (linhas 838-1007)
- Criar solicitação: `hooks/useFirebase.ts` (linhas 859-882)
- Buscar solicitações: `hooks/useFirebase.ts` (linhas 884-918)
- Atualizar status: `hooks/useFirebase.ts` (linhas 920-1007)

**Fluxo:**

1. Usuário preenche formulário de solicitação
2. Dados são salvos na coleção `solicitacoes` com status "pendente"
3. Profissional recebe notificação
4. Profissional pode aceitar/recusar a solicitação

---

### 11. **Como funciona a busca de profissionais na tela principal?**

**Resposta:**
A busca é implementada com um campo de texto que filtra os profissionais em tempo real conforme o usuário digita. A busca é feita localmente nos dados já carregados.

**Localização:**

- Tela principal: `app/HomeScreen.tsx` (linhas 1-1831)
- Estado de busca: `app/HomeScreen.tsx` (linha 38)
- Filtro: `app/HomeScreen.tsx` (linhas 200-250 aproximadamente)

---

### 12. **Como funciona o sistema de notificações de solicitações?**

**Resposta:**
O sistema utiliza listeners em tempo real do Firestore (`onSnapshot`) para detectar novas solicitações e atualizar a interface automaticamente.

**Localização:**

- Listener em tempo real: `app/HomeScreen.tsx` (linhas 100-200 aproximadamente)
- Uso de `onSnapshot`: `app/HomeScreen.tsx` (import na linha 23)

---

## ✅ VALIDAÇÕES E TRATAMENTO DE ERROS

### 13. **Quais validações são implementadas no cadastro de usuários?**

**Resposta:**
O cadastro implementa múltiplas validações para garantir a integridade dos dados:

**Localização:**

- Validações: `app/RegisterScreen.tsx` (linhas 256-312)

**Validações implementadas:**

1. Campos obrigatórios (linha 257)
2. Telefone obrigatório e formato (linhas 262-273)
3. CPF/CNPJ válido (linhas 275-294)
4. Confirmação de senha (linhas 296-300)
5. Força da senha (score mínimo 3) (linhas 302-306)
6. Aceite dos termos (linhas 308-312)

---

### 14. **Como é tratado o erro quando o Firebase não está inicializado?**

**Resposta:**
Todas as funções que utilizam Firebase verificam se o serviço está inicializado antes de executar operações, retornando erros específicos.

**Localização:**

- Verificação padrão: `hooks/useFirebase.ts` (exemplo linha 162, 195, 323, 594, 861)
- Padrão de verificação: `if (!db) return { success: false, error: 'Firebase não foi inicializado' };`

**Exemplos:**

- `useAuth().login()`: linha 162
- `useAuth().register()`: linha 195
- `useUsuarios().criarPerfilUsuario()`: linha 594
- `useSolicitacoes().criarSolicitacao()`: linha 861

---

### 15. **Como funciona o tratamento de erros nas operações assíncronas?**

**Resposta:**
Todas as operações assíncronas utilizam blocos try-catch para capturar erros e retornar objetos padronizados com `success` e `error`.

**Localização:**

- Padrão de tratamento: `hooks/useFirebase.ts` (exemplo linhas 166-173, 203-213)

**Estrutura padrão:**

```typescript
try {
  // operação
  return { success: true, data: ... };
} catch (error: any) {
  return { success: false, error: error.message || 'Mensagem padrão' };
}
```

---

## 🎨 INTERFACE E EXPERIÊNCIA DO USUÁRIO

### 16. **Como é implementada a navegação entre telas?**

**Resposta:**
A navegação utiliza Expo Router com file-based routing. As rotas são definidas na estrutura de pastas e o componente `Stack` gerencia a navegação.

**Localização:**

- Layout principal: `app/_layout.tsx` (linhas 20-42)
- Definição de rotas: `app/_layout.tsx` (linhas 24-37)
- Navegação por abas: `app/(tabs)/_layout.tsx`

---

### 17. **Como funciona o sistema de loading/states durante operações?**

**Resposta:**
Cada hook mantém um estado de `loading` que é atualizado durante operações assíncronas. As telas utilizam `ActivityIndicator` para mostrar o estado de carregamento.

**Localização:**

- Estado de loading: `hooks/useFirebase.ts` (exemplo linha 85, 291, 573, 840, 1087)
- Uso na tela: `app/RegisterScreen.tsx` (linha 609 - ActivityIndicator)

---

## 🔄 INTEGRAÇÃO E COMUNICAÇÃO

### 18. **Como os dados são sincronizados em tempo real?**

**Resposta:**
O Firestore oferece sincronização em tempo real através de listeners (`onSnapshot`) que atualizam automaticamente quando há mudanças no banco.

**Localização:**

- Listener em tempo real: `app/HomeScreen.tsx` (import linha 23)
- Uso: `app/HomeScreen.tsx` (implementação nas linhas 100-200)

---

### 19. **Como funciona a atualização da média de avaliações do profissional?**

**Resposta:**
Quando uma nova avaliação é criada, o sistema busca todas as avaliações do profissional, calcula a média e atualiza o documento do profissional automaticamente.

**Localização:**

- Cálculo da média: `hooks/useFirebase.ts` (linhas 1163-1184)
- Atualização do profissional: `hooks/useFirebase.ts` (linhas 1174-1180)

**Processo:**

1. Nova avaliação é salva
2. Busca todas as avaliações do profissional (linhas 1166-1170)
3. Calcula a média (linha 1172)
4. Atualiza o documento do profissional (linhas 1175-1180)

---

## 📱 ESPECÍFICOS DO REACT NATIVE

### 20. **Como é tratada a persistência de autenticação no React Native?**

**Resposta:**
O Firebase Auth é configurado com `AsyncStorage` para persistir a sessão do usuário, permitindo que ele permaneça logado mesmo após fechar o app.

**Localização:**

- Configuração: `config/FirebaseProvider.tsx` (linhas 212-250)
- Persistência: `config/FirebaseProvider.tsx` (linha 219 - `initializeAuth` com persistência automática no React Native)

---

### 21. **Como são tratadas as animações na interface?**

**Resposta:**
O projeto utiliza a API `Animated` do React Native para criar animações suaves, especialmente em botões e transições.

**Localização:**

- Exemplo de animação: `app/RegisterScreen.tsx` (linhas 260-271)
- Exemplo: `app/ContactRequestScreen.tsx` (linhas 276-290)

---

## 🛡️ SEGURANÇA E BOAS PRÁTICAS

### 22. **Como são protegidos os dados sensíveis (credenciais do Firebase)?**

**Resposta:**
As credenciais do Firebase estão no arquivo `config/environment.ts`, que deve ser adicionado ao `.gitignore` para não ser versionado. O arquivo `environment.example.ts` serve como template.

**Localização:**

- Credenciais: `config/environment.ts` (linhas 4-12)
- Template: `config/environment.example.ts` (linhas 4-12)
- Aviso no código: `config/environment.ts` (linha 2)

---

### 23. **Como é garantido que apenas o próprio usuário pode editar seus dados?**

**Resposta:**
As regras de segurança do Firestore verificam se o `userId` do documento corresponde ao `uid` do usuário autenticado antes de permitir operações de escrita.

**Localização:**

- Regras: `firestore.rules` (linhas 16-28)
- Função helper: `firestore.rules` (linhas 11-13 - `isOwner`)

---

## 📊 PERFORMANCE E OTIMIZAÇÕES

### 24. **Como é evitado o carregamento duplicado de dados?**

**Resposta:**
O hook `useProfissionais` utiliza um `useRef` para evitar múltiplas buscas simultâneas do mesmo conjunto de dados.

**Localização:**

- Controle de busca: `hooks/useFirebase.ts` (linhas 317-388)
- Uso de `useRef`: `hooks/useFirebase.ts` (linha 294 - `buscandoRef`)

---

### 25. **Como são otimizadas as queries do Firestore?**

**Resposta:**
As queries utilizam filtros específicos, limites de resultados e ordenação para reduzir a quantidade de dados transferidos e melhorar a performance.

**Localização:**

- Query otimizada: `hooks/useFirebase.ts` (linhas 339-365)
- Limite de resultados: `hooks/useFirebase.ts` (linha 345)

---

## 🎯 PERGUNTAS TÉCNICAS ESPECÍFICAS

### 26. **Por que usar Firebase ao invés de um backend próprio?**

**Resposta:**
Firebase oferece Backend as a Service (BaaS) que elimina a necessidade de gerenciar servidores, escalabilidade automática, sincronização em tempo real e segurança integrada.

**Localização:**

- Justificativa: `README.md` (linhas 60-62, 88-89)

---

### 27. **Como funciona o sistema de categorias de serviços?**

**Resposta:**
As categorias são armazenadas na coleção `categorias` do Firestore e podem ser ativadas/desativadas. São utilizadas para organizar e filtrar profissionais.

**Localização:**

- Configuração: `config/environment.ts` (linha 28)
- Regras: `firestore.rules` (linhas 82-88)

---

### 28. **Como é implementado o histórico de serviços?**

**Resposta:**
O histórico exibe serviços prestados e solicitados pelo usuário, permitindo visualizar detalhes e fazer avaliações.

**Localização:**

- Tela: `app/HistoryScreen.tsx` (linhas 1-2142)
- Busca de serviços: `app/HistoryScreen.tsx` (linhas 200-400 aproximadamente)

---

### 29. **Como funciona a recuperação de senha?**

**Resposta:**
A recuperação de senha utiliza o Firebase Auth que envia um email com link para redefinição.

**Localização:**

- Tela: `app/ForgotPasswordModal.tsx` (linhas 1-300)
- Implementação: Verificar uso de `sendPasswordResetEmail` do Firebase Auth

---

### 30. **Como é feita a exclusão de perfil de usuário?**

**Resposta:**
A exclusão remove o documento do Firestore e a conta do Firebase Authentication. É uma ação irreversível.

**Localização:**

- Função: `hooks/useFirebase.ts` (linhas 815-831)
- Operações:
  - Deleta documento do Firestore (linha 822)
  - Deleta conta do Auth (se implementado)
  - Remove perfil de profissional se existir (se implementado)

---

## 🔬 PERGUNTAS TÉCNICAS ESPECÍFICAS (AVANÇADAS)

### 31. **Como é implementada a prevenção de múltiplas execuções simultâneas de queries?**

**Resposta:**
O código utiliza `useRef` para rastrear se uma busca já está em andamento, evitando múltiplas chamadas simultâneas que poderiam causar race conditions ou sobrecarga no banco.

**Localização:**

- Controle de busca de profissionais: `hooks/useFirebase.ts` (linhas 294, 320-330, 388)
- Controle de busca de perfil: `hooks/useFirebase.ts` (linhas 613, 632-645, 671)

**Implementação:**

```typescript
const buscandoRef = useRef(false);
if (buscandoRef.current) {
  return { success: true, data: [] };
}
buscandoRef.current = true;
// ... operação ...
buscandoRef.current = false;
```

---

### 32. **Como o sistema trata a falta de índices compostos no Firestore?**

**Resposta:**
O código implementa um fallback que tenta fazer a query com `orderBy`, mas se falhar (por falta de índice), executa a query sem ordenação e ordena os resultados manualmente no cliente.

**Localização:**

- Tratamento de índice: `hooks/useFirebase.ts` (linhas 339-365)
- Try-catch para orderBy: `hooks/useFirebase.ts` (linhas 339-365)

**Estratégia:**

1. Tenta query com `orderBy('avaliacao', 'desc')` (linha 344)
2. Se falhar, executa query sem `orderBy` (linha 356)
3. Aplica filtros de categoria e limite em ambos os casos
4. Ordenação manual pode ser feita no cliente se necessário

---

### 33. **Como é implementada a normalização de strings para busca case-insensitive e sem acentos?**

**Resposta:**
A busca utiliza normalização Unicode (NFD) para remover acentos e converte tudo para lowercase, permitindo buscas que ignoram acentuação e maiúsculas/minúsculas.

**Localização:**

- Normalização na busca: `app/SearchResultsScreen.tsx` (linhas 144-148)
- Uso de `normalize('NFD')`: `app/SearchResultsScreen.tsx` (linha 144)

**Implementação:**

```typescript
const termoBusca = busca
  .trim()
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, ""); // Remove acentos
```

**Benefícios:**

- Busca "jose" encontra "José"
- Busca "MARIA" encontra "maria"
- Busca "eletricista" encontra "Eletricista"

---

### 34. **Como o sistema identifica o profissionalId quando uma avaliação é criada a partir de diferentes tipos de serviços?**

**Resposta:**
O sistema implementa uma lógica de fallback com múltiplas tentativas para identificar o `profissionalId`, já que serviços podem ter estruturas diferentes (solicitados vs prestados).

**Localização:**

- Lógica de identificação: `app/HistoryScreen.tsx` (linhas 545-570)

**Estratégia de fallback:**

1. Tenta pegar `profissionalId` diretamente do serviço (linha 548)
2. Se não encontrar, busca pelo `usuarioId` usando `verificarSeEhProfissional()` (linhas 551-560)
3. Como último recurso, tenta usar o ID do serviço (linhas 563-565)
4. Se nenhum funcionar, exibe erro ao usuário (linhas 567-570)

---

### 35. **Como é implementado o uso de useCallback e useMemo para otimização de performance?**

**Resposta:**
O código utiliza `useCallback` para memoizar funções que são passadas como props ou dependências, e `useMemo` para cálculos custosos que dependem de estados específicos.

**Localização:**

- useCallback em hooks: `hooks/useFirebase.ts` (linhas 317, 502, 591, 629, 697, 777)
- useMemo na busca: `app/SearchResultsScreen.tsx` (linhas 133-191)
- Dependências: `app/SearchResultsScreen.tsx` (linha 191)

**Exemplos:**

- `buscarProfissionais` usa `useCallback` com dependência `[db]` (linha 317)
- `profissionaisOrdenados` usa `useMemo` com dependências `[ordenacaoAscendente, cidadeSelecionada, busca, profissionaisParaUsar]` (linha 191)

**Benefícios:**

- Evita recriação desnecessária de funções
- Evita recálculo de listas filtradas quando dependências não mudam
- Melhora performance em re-renders

---

### 36. **Como o sistema trata erros específicos do Firestore (como permission-denied)?**

**Resposta:**
O código verifica códigos de erro específicos do Firestore e retorna mensagens personalizadas para diferentes tipos de erro, melhorando a experiência do usuário.

**Localização:**

- Tratamento de permission-denied: `hooks/useFirebase.ts` (linhas 663-666)
- Verificação de código de erro: `hooks/useFirebase.ts` (linha 664)

**Implementação:**

```typescript
if (
  error.code === "permission-denied" ||
  error.message?.includes("permission")
) {
  return {
    success: false,
    error: "Permissão negada. Verifique as regras do Firestore.",
  };
}
```

---

### 37. **Como funciona a busca em arrays de serviços dentro dos perfis de profissionais?**

**Resposta:**
A busca verifica se o profissional possui um array `servicos` e faz busca parcial (case-insensitive e sem acentos) em cada item do array.

**Localização:**

- Busca em array: `app/SearchResultsScreen.tsx` (linhas 151-154, 159)

**Implementação:**

```typescript
const servicos = Array.isArray(prof.servicos)
  ? prof.servicos.map((s: string) =>
      (s || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
    )
  : [];
const temServicoMatch = servicos.some((servico: string) =>
  servico.includes(termoBusca)
);
```

**Características:**

- Verifica se `servicos` é um array antes de processar
- Normaliza cada serviço individualmente
- Usa `Array.some()` para verificar se algum serviço corresponde

---

### 38. **Como é implementado o controle de estado de loading para evitar múltiplas requisições simultâneas do mesmo perfil?**

**Resposta:**
O hook `buscarPerfilUsuario` utiliza um `useRef` que armazena o `userId` da busca em andamento, impedindo que a mesma busca seja executada múltiplas vezes simultaneamente.

**Localização:**

- Controle por userId: `hooks/useFirebase.ts` (linhas 613-671)
- Verificação: `hooks/useFirebase.ts` (linhas 632-634)
- Reset: `hooks/useFirebase.ts` (linha 671)

**Diferença do padrão:**

- Em vez de apenas `useRef(false)`, usa `useRef<string | null>(null)`
- Armazena o `userId` específico sendo buscado
- Permite buscas diferentes simultaneamente, mas bloqueia a mesma busca

---

### 39. **Como o sistema calcula a média de avaliações quando há categorias diferentes?**

**Resposta:**
Quando uma avaliação possui categorias (qualidade, preço, pontualidade, trato pessoal), o sistema calcula a média aritmética dessas categorias e usa como nota geral. Se não houver categorias, usa a nota fornecida diretamente.

**Localização:**

- Cálculo de média: `hooks/useFirebase.ts` (linhas 1140-1141)
- Filtro de valores numéricos: `hooks/useFirebase.ts` (linha 1140)
- Cálculo: `hooks/useFirebase.ts` (linha 1141)

**Implementação:**

```typescript
if (categorias) {
  avaliacaoData.categorias = categorias;
  const valores = Object.values(categorias).filter(
    (v): v is number => typeof v === "number"
  );
  avaliacaoData.nota =
    valores.reduce((acc, val) => acc + val, 0) / valores.length;
}
```

**Características:**

- Filtra apenas valores numéricos
- Calcula média aritmética
- Sobrescreve a nota fornecida se houver categorias

---

### 40. **Como é implementada a ordenação reversível (ascendente/descendente) na lista de profissionais?**

**Resposta:**
A ordenação utiliza um estado booleano `ordenacaoAscendente` que inverte a lógica de comparação, permitindo ordenar do melhor para o pior ou vice-versa.

**Localização:**

- Ordenação: `app/SearchResultsScreen.tsx` (linhas 178-190)
- Estado: Verificar definição de `ordenacaoAscendente` no componente

**Lógica:**

```typescript
if (ordenacaoAscendente) {
  // Do melhor para o pior (maior nota primeiro)
  return avaliacaoB - avaliacaoA;
} else {
  // Do pior para o melhor (menor nota primeiro)
  return avaliacaoA - avaliacaoB;
}
```

**Observação:** O nome `ordenacaoAscendente` pode ser confuso, pois quando `true`, ordena de forma descendente (maior para menor).

---

### 41. **Como o sistema garante que dados não sejam perdidos mesmo quando uma query falha?**

**Resposta:**
O código implementa um padrão de "graceful degradation" onde, mesmo em caso de erro, retorna uma lista vazia com sucesso ao invés de falhar completamente, evitando que a UI trave.

**Localização:**

- Tratamento graceful: `hooks/useFirebase.ts` (linhas 377-380)

**Implementação:**

```typescript
catch (error: any) {
  // Em caso de erro, define lista vazia e retorna sucesso (para não travar a UI)
  setProfissionais([]);
  return { success: true, data: [], error: error.message || 'Erro ao buscar profissionais' };
}
```

**Benefícios:**

- App continua funcional mesmo com erro de rede
- Usuário vê lista vazia ao invés de tela de erro
- Erro é logado mas não interrompe a experiência

---

### 42. **Como é implementado o timeout de segurança no listener de autenticação?**

**Resposta:**
O hook `useAuth` implementa um timeout de 10 segundos que força o estado de loading a ser `false`, evitando que a tela fique travada em loading infinito caso o listener não responda.

**Localização:**

- Timeout: `hooks/useFirebase.ts` (linhas 108-111, 125, 131, 150)
- Limpeza: `hooks/useFirebase.ts` (linha 150)

**Implementação:**

```typescript
const timeoutId = setTimeout(() => {
  console.warn("⚠️ useAuth: Timeout - parando loading após 10 segundos");
  setLoading(false);
}, 10000);

// Limpa timeout quando listener responde
clearTimeout(timeoutId);
```

**Benefícios:**

- Evita loading infinito
- Melhora experiência do usuário
- Permite que app continue mesmo com problemas de rede

---

### 43. **Como o sistema diferencia entre serviços prestados e serviços solicitados no histórico?**

**Resposta:**
O sistema verifica a estrutura do objeto de serviço para identificar se possui `profissionalId` (serviço solicitado) ou `usuarioId` (serviço prestado), e ajusta a lógica de exibição e avaliação conforme o tipo.

**Localização:**

- Identificação de tipo: `app/HistoryScreen.tsx` (linhas 545-570)
- Lógica condicional: `app/HistoryScreen.tsx` (linhas 546-560)

**Estratégia:**

- Serviço solicitado: possui `profissionalId` diretamente
- Serviço prestado: possui `usuarioId`, precisa buscar o `profissionalId` através de `verificarSeEhProfissional()`

---

### 44. **Como é implementada a prevenção de memory leaks nos listeners do Firestore?**

**Resposta:**
Os listeners do Firestore retornam funções de unsubscribe que são chamadas no cleanup do `useEffect`, garantindo que os listeners sejam removidos quando o componente desmonta.

**Localização:**

- Listener de autenticação: `hooks/useFirebase.ts` (linhas 118-156)
- Cleanup: `hooks/useFirebase.ts` (linha 150 - `unsubscribe()`)
- Flag de controle: `hooks/useFirebase.ts` (linhas 114, 123, 130, 148 - `isUnsubscribed`)

**Padrão:**

```typescript
useEffect(() => {
  let isUnsubscribed = false;
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (isUnsubscribed) return; // Previne execução após desmontagem
    // ... lógica ...
  });

  return () => {
    isUnsubscribed = true;
    unsubscribe(); // Remove listener
  };
}, [dependencies]);
```

---

## 📝 DICAS PARA A APRESENTAÇÃO

1. **Tenha o projeto aberto no editor** para navegar rapidamente
2. **Conheça os números das linhas** principais mencionadas acima
3. **Demonstre o fluxo completo** de uma funcionalidade (ex: cadastro → login → busca → solicitação)
4. **Explique a arquitetura** antes de entrar em detalhes
5. **Destaque as decisões técnicas** (por que Firebase, por que React Native, etc.)
6. **Mostre as regras de segurança** e explique a importância
7. **Demonstre validações** em tempo real no app

---

## 🔗 ARQUIVOS PRINCIPAIS PARA REVISÃO RÁPIDA

- `config/FirebaseProvider.tsx` - Inicialização do Firebase
- `hooks/useFirebase.ts` - Lógica de negócio e comunicação com Firebase
- `app/RegisterScreen.tsx` - Cadastro de usuários
- `app/HomeScreen.tsx` - Tela principal
- `firestore.rules` - Regras de segurança
- `app/HistoryScreen.tsx` - Histórico e avaliações
- `app/ContactRequestScreen.tsx` - Solicitações de contato

---

**Boa sorte na apresentação! 🚀**
