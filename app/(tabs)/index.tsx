/**
 * Tela Inicial da Aba Home (Index)
 * 
 * Esta tela funciona como um "roteador inteligente" que decide para onde
 * redirecionar o usuário baseado em seu estado de autenticação.
 * 
 * Fluxo de navegação:
 * - Usuário autenticado → HomeScreen (tela principal do app)
 * - Usuário não autenticado → SplashScreen (tela de boas-vindas/login)
 * 
 * Esta tela não exibe conteúdo visual - apenas gerencia a navegação inicial.
 */

import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../../hooks/useFirebase';

/**
 * Componente Index - Roteador de Autenticação
 * 
 * Este componente:
 * 1. Verifica o estado de autenticação do usuário
 * 2. Aguarda inicialização do Firebase
 * 3. Redireciona para a tela apropriada baseado no estado
 * 4. Previne múltiplas navegações com flag hasNavigated
 */
export default function Index() {
  const router = useRouter();
  
  // Hook de autenticação: fornece estado do usuário, loading e inicialização
  const { user, loading, isInitialized } = useAuth();
  
  // Flag para prevenir múltiplas navegações (evita loops de redirecionamento)
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    // Caso 1: Firebase ainda está carregando - aguardar
    // Não faz nada enquanto o estado de autenticação está sendo verificado
    if (loading) {
      return;
    }

    // Caso 2: Já navegou anteriormente - não navegar novamente
    // Previne re-navegação desnecessária quando o componente re-renderiza
    if (hasNavigated) {
      return;
    }

    // Caso 3: Usuário está autenticado - redirecionar para HomeScreen
    // Usuário logado vai direto para a tela principal do aplicativo
    if (user) {
      setHasNavigated(true);
      router.replace('/HomeScreen'); // replace ao invés de push para não permitir voltar
      return;
    }

    // Caso 4: Firebase ainda não inicializou completamente
    // Aguarda até 2 segundos para o Firebase inicializar antes de decidir
    if (!isInitialized) {
      const timer = setTimeout(() => {
        // Se após 2 segundos ainda não inicializou, vai para SplashScreen mesmo assim
        // O SplashScreen/LoginScreen tratará o caso de modo teste ou erro
        if (!hasNavigated) {
          setHasNavigated(true);
          router.replace('/SplashScreen');
        }
      }, 2000);

      // Cleanup: cancela o timer se o componente desmontar ou dependências mudarem
      return () => clearTimeout(timer);
    }

    // Caso 5: Usuário não autenticado e Firebase inicializado
    // Redireciona para SplashScreen (tela de boas-vindas/login)
    if (!hasNavigated) {
      setHasNavigated(true);
      router.replace('/SplashScreen');
    }
  }, [user, loading, isInitialized, router, hasNavigated]);

  // Retorna uma View vazia (invisível) enquanto decide para onde navegar
  // A navegação acontece tão rápido que o usuário não vê esta tela
  return <View style={{ flex: 1 }} />;
}