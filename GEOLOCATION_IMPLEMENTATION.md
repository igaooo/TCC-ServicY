# Implementação de Geolocalização e Busca por Proximidade

Este documento descreve as funcionalidades de geolocalização implementadas no ServicY.

## ✅ Funcionalidades Implementadas

### 1. Hook useLocation ✅
- **Arquivo**: `hooks/useLocation.ts`
- **Funcionalidades**:
  - Obter localização atual do usuário
  - Geocodificação (endereço → coordenadas)
  - Geocodificação reversa (coordenadas → endereço)
  - Calcular distância entre dois pontos (fórmula de Haversine)
  - Obter endereço completo com geocodificação automática
  - Solicitar permissões de localização

### 2. Busca de Profissionais por Distância ✅
- **Hook**: `useProfissionais` em `hooks/useFirebase.ts`
- **Função**: `buscarProfissionaisPorDistancia`
- **Funcionalidades**:
  - Busca profissionais dentro de um raio especificado (em km)
  - Filtra por categoria (opcional)
  - Ordena por distância (mais próximo primeiro)
  - Retorna distância calculada para cada profissional

### 3. Tela de Mapa ✅
- **Arquivo**: `app/MapScreen.tsx`
- **Funcionalidades**:
  - Mapa interativo com `react-native-maps`
  - Mostra localização atual do usuário
  - Exibe marcadores de profissionais próximos
  - Filtro por raio de busca (5, 10, 20, 50 km)
  - Lista de profissionais próximos na parte inferior
  - Modal com detalhes ao tocar em marcador
  - Botão para centralizar no usuário

### 4. Integração com Menu ✅
- Botão "Mapa" adicionado ao menu de perfil
- Navegação para `MapScreen` implementada

## 📋 Estrutura de Dados

### Profissionais no Firestore
Os profissionais agora podem ter os seguintes campos adicionais:
```typescript
{
  // ... campos existentes ...
  latitude?: number;      // Latitude do endereço
  longitude?: number;     // Longitude do endereço
  endereco?: string;      // Endereço completo
  cidade?: string;
  estado?: string;
}
```

## 🚀 Como Usar

### 1. Obter Localização do Usuário
```typescript
import { useLocation } from '../hooks/useLocation';

const { obterLocalizacao, localizacao } = useLocation();

// Solicita permissão e obtém localização
const coords = await obterLocalizacao();
```

### 2. Buscar Profissionais por Distância
```typescript
import { useProfissionais } from '../hooks/useFirebase';

const { buscarProfissionaisPorDistancia } = useProfissionais();

// Busca profissionais em um raio de 10km
const resultado = await buscarProfissionaisPorDistancia(
  { latitude: -23.5505, longitude: -46.6333 }, // Coordenadas do usuário
  10, // Raio em km
  'eletricista' // Categoria opcional
);
```

### 3. Geocodificar Endereço
```typescript
const { geocodificar } = useLocation();

// Converte endereço em coordenadas
const coords = await geocodificar(
  'Rua Exemplo, 123',
  'São Paulo',
  'SP'
);
```

### 4. Geocodificação Reversa
```typescript
const { geocodificarReverso } = useLocation();

// Converte coordenadas em endereço
const endereco = await geocodificarReverso({
  latitude: -23.5505,
  longitude: -46.6333
});
```

## 🔧 Configuração Necessária

### 1. Permissões (app.json)
```json
{
  "expo": {
    "plugins": [
      [
        "expo-location",
        {
          "locationAlwaysAndWhenInUsePermission": "Este app precisa de acesso à localização para encontrar profissionais próximos."
        }
      ]
    ],
    "ios": {
      "infoPlist": {
        "NSLocationWhenInUseUsageDescription": "Este app precisa de acesso à localização para encontrar profissionais próximos.",
        "NSLocationAlwaysUsageDescription": "Este app precisa de acesso à localização para encontrar profissionais próximos."
      }
    },
    "android": {
      "permissions": [
        "ACCESS_FINE_LOCATION",
        "ACCESS_COARSE_LOCATION"
      ]
    }
  }
}
```

### 2. Google Maps API Key (Android)
Para Android, você precisa configurar a chave da API do Google Maps:

1. Obtenha uma chave da API do Google Maps
2. Adicione no `app.json`:
```json
{
  "expo": {
    "android": {
      "config": {
        "googleMaps": {
          "apiKey": "SUA_CHAVE_AQUI"
        }
      }
    }
  }
}
```

### 3. Google Maps API Key (iOS)
Para iOS, adicione no `app.json`:
```json
{
  "expo": {
    "ios": {
      "config": {
        "googleMapsApiKey": "SUA_CHAVE_AQUI"
      }
    }
  }
}
```

## 📝 Próximos Passos (Opcional)

1. **Atualizar Coordenadas ao Cadastrar Profissional**:
   - Adicionar geocodificação automática no `ProfessionalRegistrationScreen`
   - Atualizar coordenadas quando endereço for modificado

2. **Melhorar Performance**:
   - Usar índices geográficos do Firestore (GeoFirestore)
   - Implementar cache de localizações

3. **Funcionalidades Adicionais**:
   - Rotas para profissionais
   - Filtro por distância na busca principal
   - Histórico de localizações

## ⚠️ Notas Importantes

- **Permissões**: O app solicita permissões de localização automaticamente
- **Precisão**: A precisão da localização depende do dispositivo e condições
- **Firebase Storage**: Para produção, considere usar GeoFirestore para buscas mais eficientes
- **API Keys**: As chaves do Google Maps são necessárias para o mapa funcionar em produção

## 🐛 Troubleshooting

### Mapa não aparece
- Verifique se a API key do Google Maps está configurada
- Certifique-se de que as permissões foram concedidas

### Localização não funciona
- Verifique permissões no dispositivo
- Teste em dispositivo físico (não funciona bem no emulador)

### Profissionais não aparecem no mapa
- Verifique se os profissionais têm `latitude` e `longitude` no Firestore
- Certifique-se de que o raio de busca está adequado

