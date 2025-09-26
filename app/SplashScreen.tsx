import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Image, StyleSheet, TouchableWithoutFeedback } from 'react-native';

export default function SplashScreen() {
  const router = useRouter();

  const handlePress = () => {
    router.replace('/WelcomeScreen'); // substitui no histórico
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <LinearGradient colors={['#ffffff', '#f2c29d']} style={styles.container}>
        <Image
          source={require('../assets/Logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 200,
  },
});
