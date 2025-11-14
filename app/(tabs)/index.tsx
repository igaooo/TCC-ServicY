import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useAuth } from '../../hooks/useFirebase';

export default function Index() {
  const router = useRouter();
  const { user, loading, isInitialized } = useAuth();
  const [hasNavigated, setHasNavigated] = useState(false);

  useEffect(() => {
    // Aguardar um pouco para dar tempo do Firebase inicializar
    if (loading) {
      return;
    }

    // Se já navegou, não navegar novamente
    if (hasNavigated) {
      return;
    }

    // Se usuário está autenticado, vai direto para HomeScreen
    if (user) {
      setHasNavigated(true);
      router.replace('/HomeScreen');
      return;
    }

    // Se Firebase não inicializou, aguardar um pouco mais antes de decidir
    if (!isInitialized) {
      const timer = setTimeout(() => {
        // Se após 2 segundos ainda não inicializou, vai para SplashScreen mesmo assim
        // (modo teste será tratado no LoginScreen)
        if (!hasNavigated) {
          setHasNavigated(true);
          router.replace('/SplashScreen');
        }
      }, 2000);

      return () => clearTimeout(timer);
    }

    // Usuário não autenticado e Firebase inicializado - vai para SplashScreen
    if (!hasNavigated) {
      setHasNavigated(true);
      router.replace('/SplashScreen');
    }
  }, [user, loading, isInitialized, router, hasNavigated]);

  return <View style={{ flex: 1 }} />;
}