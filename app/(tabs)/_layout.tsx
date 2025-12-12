/**
 * Layout das Abas de Navegação (Tab Navigator)
 * 
 * Este arquivo define a estrutura de navegação por abas da aplicação.
 * Usa Expo Router para criar um sistema de abas na parte inferior da tela,
 * permitindo navegação rápida entre as principais seções do app.
 * 
 * @see https://docs.expo.dev/router/introduction
 */

import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import { IconSymbol } from '@/components/ui/IconSymbol';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

/**
 * Componente de Layout das Abas
 * 
 * Define duas abas principais:
 * - Home (index.tsx): Tela inicial/principal
 * - Explore (explore.tsx): Tela de exploração de serviços
 */
export default function TabLayout() {
  // Detecta o tema atual do sistema (claro/escuro)
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        // Cor do ícone/texto da aba ativa - adapta ao tema
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        
        // Oculta o header padrão (cada tela gerencia seu próprio header se necessário)
        headerShown: false,
        
        // Componente customizado para botões das abas com feedback tátil (haptic)
        // Adiciona vibração sutil ao tocar nas abas
        tabBarButton: HapticTab,
        
        // Componente de fundo da barra de abas (com efeito blur no iOS)
        tabBarBackground: TabBarBackground,
        
        // Estilos específicos por plataforma
        tabBarStyle: Platform.select({
          ios: {
            // No iOS, usa posição absoluta para permitir efeito blur transparente
            // O blur fica visível através da barra de abas
            position: 'absolute',
          },
          // Android/Web: usa estilos padrão
          default: {},
        }),
      }}>
      {/* Aba Home - Tela Principal */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          // Ícone da aba: casa preenchida (SF Symbol no iOS, equivalente em outras plataformas)
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      
      {/* Aba Explore - Tela de Exploração */}
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          // Ícone da aba: avião de papel preenchido (representa exploração/descoberta)
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
