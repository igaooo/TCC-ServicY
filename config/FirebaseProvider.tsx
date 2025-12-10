import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence, Auth } from 'firebase/auth';
import { initializeFirestore, getFirestore, Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { FIREBASE_CONFIG } from './firebase-init';

interface FirebaseContextType {
  app: FirebaseApp | null;
  auth: Auth | null;
  db: Firestore | null;
  isInitialized: boolean;
}

const FirebaseContext = createContext<FirebaseContextType>({
  app: null,
  auth: null,
  db: null,
  isInitialized: false,
});

export const useFirebaseContext = () => {
  const context = useContext(FirebaseContext);
  if (!context) {
    throw new Error('useFirebaseContext deve ser usado dentro de FirebaseProvider');
  }
  return context;
};

interface FirebaseProviderProps {
  children: ReactNode;
}

export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({ children }) => {
  const [app, setApp] = useState<FirebaseApp | null>(null);
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    let mounted = true;
    let retryCount = 0;
    const MAX_RETRIES = 3;

    const initializeFirebase = async () => {
      try {
        // Delay progressivo para garantir que tudo está pronto
        const delay = 1000 + (retryCount * 500);
        await new Promise(resolve => setTimeout(resolve, delay));

        let appInstance: FirebaseApp;
        if (getApps().length === 0) {
          appInstance = initializeApp(FIREBASE_CONFIG);
          console.log('✅ Firebase App inicializado');
        } else {
          appInstance = getApp();
          console.log('✅ Firebase App já existente');
        }

        if (!mounted) return;

        // Aguardar um pouco mais para os serviços serem registrados
        await new Promise(resolve => setTimeout(resolve, 300));

        // Inicializar Firestore com suporte para React Native
        let dbInstance: Firestore | null = null;
        try {
          // Tenta usar initializeFirestore para React Native
          try {
            dbInstance = initializeFirestore(appInstance, {
              experimentalAutoDetectLongPolling: true,
            });
            console.log('✅ Firestore inicializado com initializeFirestore');
          } catch (initError: any) {
            // Se já foi inicializado, usa getFirestore
            if (initError.message?.includes('already been initialized') || 
                initError.message?.includes('already initialized')) {
              dbInstance = getFirestore(appInstance);
              console.log('✅ Firestore obtido (já inicializado)');
            } else {
              // Tenta com getFirestore como fallback
              dbInstance = getFirestore(appInstance);
              console.log('✅ Firestore inicializado com getFirestore');
            }
          }
        } catch (error: any) {
          console.warn('⚠️ Erro ao inicializar Firestore:', error.message);
          
          // Tentar novamente após um delay
          if (retryCount < MAX_RETRIES) {
            retryCount++;
            console.log(`🔄 Tentando novamente (tentativa ${retryCount}/${MAX_RETRIES})...`);
            setTimeout(() => initializeFirebase(), 1000);
            return;
          }
        }

        // Inicializar Auth com AsyncStorage para persistência no React Native
        let authInstance: Auth | null = null;
        try {
          // Tenta usar initializeAuth com AsyncStorage para React Native
          try {
            authInstance = initializeAuth(appInstance, {
              persistence: getReactNativePersistence(AsyncStorage),
            });
            console.log('✅ Firebase Auth inicializado com initializeAuth + AsyncStorage');
          } catch (initError: any) {
            // Se já foi inicializado, usa getAuth
            if (initError.message?.includes('already been initialized') ||
                initError.message?.includes('already initialized')) {
              authInstance = getAuth(appInstance);
              console.log('✅ Firebase Auth obtido (já inicializado)');
            } else {
              // Fallback para getAuth
              authInstance = getAuth(appInstance);
              console.log('✅ Firebase Auth inicializado com getAuth');
            }
          }
        } catch (error: any) {
          console.warn('⚠️ Erro ao inicializar Firebase Auth:', error.message);
          
          // Tentar novamente após um delay
          if (retryCount < MAX_RETRIES && !dbInstance) {
            retryCount++;
            console.log(`🔄 Tentando novamente (tentativa ${retryCount}/${MAX_RETRIES})...`);
            setTimeout(() => initializeFirebase(), 1000);
            return;
          }
        }

        if (mounted) {
          setApp(appInstance);
          setDb(dbInstance);
          setAuth(authInstance);
          
          const fullyInitialized = dbInstance !== null && authInstance !== null;
          setIsInitialized(fullyInitialized);
          
          if (fullyInitialized) {
            console.log('🎉 Firebase inicializado com sucesso!');
            console.log(`📍 Plataforma: ${Platform.OS}`);
          } else {
            console.warn('⚠️ Firebase parcialmente inicializado');
            if (!dbInstance) console.warn('  - Firestore não disponível');
            if (!authInstance) console.warn('  - Auth não disponível');
          }
        }
      } catch (error: any) {
        console.error('❌ Erro ao inicializar Firebase:', error.message);
        console.error('Stack:', error.stack);
        
        if (mounted && retryCount < MAX_RETRIES) {
          retryCount++;
          console.log(`🔄 Tentando novamente após erro (tentativa ${retryCount}/${MAX_RETRIES})...`);
          setTimeout(() => initializeFirebase(), 2000);
        } else if (mounted) {
          setIsInitialized(false);
        }
      }
    };

    initializeFirebase();

    return () => {
      mounted = false;
    };
  }, []);

  // Função para obter Auth de forma lazy (só quando necessário)
  const getAuthInstance = (): Auth | null => {
    if (auth) return auth;
    if (!app) return null;
    
    try {
      const authInstance = getAuth(app);
      if (authInstance && !auth) {
        setAuth(authInstance);
      }
      return authInstance;
    } catch {
      return null;
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        app,
        auth: auth || getAuthInstance(),
        db,
        isInitialized,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

