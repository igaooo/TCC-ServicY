# 📊 Documentação do Dashboard para Profissionais

## Visão Geral

O **Dashboard** é uma tela dedicada que fornece uma visão completa e detalhada do desempenho do profissional na plataforma ServicY. Ele apresenta métricas, estatísticas e informações relevantes para ajudar o profissional a entender melhor seu negócio.

## 🎯 Funcionalidades Implementadas

### 1. **Métricas Principais (Cards)**

O dashboard exibe 4 cards principais com informações essenciais:

- **Total de Serviços**: Número total de solicitações recebidas
- **Concluídos**: Quantidade de serviços finalizados com sucesso
- **Pendentes**: Solicitações aguardando aprovação/resposta
- **Este Mês**: Serviços recebidos no mês atual

### 2. **Card de Avaliação**

Exibe a avaliação média do profissional com:
- Nota média (0-5 estrelas)
- Total de avaliações recebidas
- Ícone visual destacado

### 3. **Estatísticas de Desempenho**

Mostra duas métricas importantes:

- **Taxa de Resposta**: Percentual de solicitações aceitas em relação ao total
  - Calculado como: `(Aceitas + Concluídas) / Total × 100`
  - Barra de progresso visual

- **Taxa de Conclusão**: Percentual de serviços concluídos em relação aos aceitos
  - Calculado como: `Concluídos / (Aceitos + Concluídos) × 100`
  - Barra de progresso visual

### 4. **Distribuição de Avaliações**

Gráfico de barras mostrando:
- Quantidade de avaliações por nota (1 a 5 estrelas)
- Percentual de cada nota
- Visualização com estrelas e barras de progresso

### 5. **Serviços Recentes**

Lista dos últimos 5 serviços com:
- Nome do cliente
- Data da solicitação
- Status (Pendente, Aceita, Concluída, Recusada)
- Mensagem do cliente (primeiras 2 linhas)

## 🔧 Como Funciona

### Fluxo de Dados

1. **Verificação de Profissional**
   - O sistema verifica se o usuário logado é um profissional
   - Se não for, exibe dados vazios (zeros)

2. **Busca de Solicitações**
   - Busca todas as solicitações do profissional no Firestore
   - Filtra por status (pendente, aceita, concluída, recusada)
   - Calcula estatísticas do mês atual

3. **Busca de Avaliações**
   - Busca todas as avaliações do profissional
   - Calcula média aritmética
   - Distribui por nota (1-5 estrelas)

4. **Busca de Perfis de Clientes**
   - Para cada serviço recente, busca o nome do cliente
   - Formata datas para exibição

### Cálculos Realizados

#### Taxa de Resposta
```typescript
taxaResposta = (servicosAceitos + servicosConcluidos) / totalServicos × 100
```

#### Taxa de Conclusão
```typescript
taxaConclusao = servicosConcluidos / (servicosAceitos + servicosConcluidos) × 100
```

#### Avaliação Média
```typescript
avaliacaoMedia = somaTodasNotas / totalAvaliacoes
```

#### Serviços do Mês
```typescript
servicosMes = solicitações onde dataCriacao >= primeiroDiaDoMes
```

## 📱 Interface do Usuário

### Estrutura Visual

```
┌─────────────────────────────────┐
│  Header (Gradiente Laranja)     │
│  - Título: Dashboard            │
│  - Subtítulo: Visão geral       │
│  - Botão voltar                 │
└─────────────────────────────────┘
┌─────────────────────────────────┐
│  Cards de Métricas (2x2)        │
│  [Total] [Concluídos]           │
│  [Pendentes] [Este Mês]         │
└─────────────────────────────────┘
┌─────────────────────────────────┐
│  Card de Avaliação              │
│  ⭐ 4.7 - 42 avaliações         │
└─────────────────────────────────┘
┌─────────────────────────────────┐
│  Desempenho                     │
│  Taxa de Resposta: 85% ████████ │
│  Taxa de Conclusão: 92% ████████│
└─────────────────────────────────┘
┌─────────────────────────────────┐
│  Distribuição de Avaliações     │
│  5⭐ ████████████ 26            │
│  4⭐ ██████ 12                   │
│  3⭐ ██ 3                        │
│  2⭐ █ 1                         │
│  1⭐ 0                           │
└─────────────────────────────────┘
┌─────────────────────────────────┐
│  Serviços Recentes               │
│  - Cliente 1 | Pendente         │
│  - Cliente 2 | Aceita           │
│  - Cliente 3 | Concluída        │
└─────────────────────────────────┘
```

### Cores e Status

- **Pendente**: Laranja (#FFA500)
- **Aceita**: Verde (#28a745)
- **Concluída**: Azul (#17a2b8)
- **Recusada**: Vermelho (#dc3545)

## 🚀 Como Acessar

1. Faça login como profissional
2. Na tela inicial (HomeScreen), clique no ícone de perfil (canto superior direito)
3. No menu dropdown, selecione **"Dashboard"**
4. A tela será aberta com todas as métricas

## 📊 Dados Exibidos

### Quando o Profissional Tem Dados

- Todas as métricas são calculadas em tempo real
- Dados são buscados do Firestore
- Atualização automática ao abrir a tela

### Quando o Profissional Não Tem Dados

- Todos os valores aparecem como 0
- Mensagens vazias são exibidas
- Interface permanece funcional

## 🔄 Atualização de Dados

Os dados são atualizados:
- **Ao abrir a tela**: Busca completa dos dados
- **Ao voltar e reabrir**: Nova busca é realizada
- **Não há atualização em tempo real**: Dados são estáticos durante a visualização

> **Nota**: Para atualização em tempo real, seria necessário implementar listeners do Firestore (similar ao que existe em HomeScreen para solicitações pendentes).

## 🎨 Animações

O dashboard inclui:
- **Fade in**: Aparição suave dos elementos
- **Slide up**: Elementos deslizam de baixo para cima
- **Transições**: Animações ao abrir/fechar

## 📝 Estrutura de Arquivos

```
app/
  └── DashboardScreen.tsx    # Tela principal do dashboard

hooks/
  └── useFirebase.ts          # Funções de busca (já existentes)
    - buscarSolicitacoesProfissional()
    - buscarAvaliacoesProfissional()
    - verificarSeEhProfissional()
    - buscarPerfilUsuario()
```

## 🔍 Detalhes Técnicos

### Hooks Utilizados

- `useAuth()`: Para obter usuário logado
- `useProfissionais()`: Para verificar se é profissional
- `useSolicitacoes()`: Para buscar solicitações
- `useAvaliacoes()`: Para buscar avaliações
- `useUsuarios()`: Para buscar nomes de clientes

### Performance

- **Otimizações**:
  - Evita múltiplas buscas simultâneas (usando refs)
  - Cache de dados do usuário
  - Limite de serviços recentes (5 itens)

- **Melhorias Futuras**:
  - Cache de dados do dashboard
  - Atualização incremental
  - Paginação para serviços recentes

## 🐛 Tratamento de Erros

O dashboard trata erros de forma elegante:
- Se não for profissional: Exibe dados vazios
- Se houver erro na busca: Exibe dados vazios
- Se cliente não tiver perfil: Usa "Cliente" como nome padrão
- Se não houver avaliações: Exibe 0.0 como média

## 📈 Métricas Futuras (Sugestões)

Possíveis melhorias para o dashboard:

1. **Gráfico de Tendência**: Evolução de serviços ao longo do tempo
2. **Receita**: Total ganho (se houver sistema de pagamento)
3. **Tempo Médio de Resposta**: Quanto tempo leva para responder
4. **Categorias Mais Solicitadas**: Quais serviços são mais pedidos
5. **Comparação Mensal**: Comparar mês atual com anterior
6. **Meta de Serviços**: Definir e acompanhar metas

## ✅ Checklist de Implementação

- [x] Tela DashboardScreen.tsx criada
- [x] Métricas principais implementadas
- [x] Card de avaliação
- [x] Estatísticas de desempenho
- [x] Distribuição de avaliações
- [x] Serviços recentes
- [x] Rota no menu de perfil
- [x] Animações de entrada
- [x] Tratamento de erros
- [x] Loading state
- [x] Estados vazios

## 🎯 Conclusão

O Dashboard fornece uma visão completa e profissional do desempenho do profissional na plataforma, ajudando a:
- Entender o volume de trabalho
- Acompanhar taxa de resposta e conclusão
- Ver avaliações recebidas
- Monitorar serviços recentes

Tudo isso em uma interface limpa, moderna e fácil de usar! 🚀

