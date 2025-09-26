import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Aguarda um pouco para garantir que o layout esteja montado
    const timer = setTimeout(() => {
      router.replace('/SplashScreen');
    }, 100);

    return () => clearTimeout(timer);
  }, [router]);

  return <View style={{ flex: 1 }} />;
}