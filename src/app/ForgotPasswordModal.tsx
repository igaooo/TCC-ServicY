import React, { useEffect, useState } from 'react';
import {
    Animated,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';

interface ForgotPasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

// Componente modal para recuperação de senha
// Implementa um fluxo em 3 etapas: email, código e nova senha
export default function ForgotPasswordModal({ visible, onClose }: ForgotPasswordModalProps) {
  // Estado que controla qual etapa do fluxo está sendo exibida (1, 2 ou 3)
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '']); // Array para os 4 dígitos do código
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Referências para animações do modal
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(300))[0];
  const contentFadeAnim = useState(new Animated.Value(1))[0];

  // Efeito que anima o modal quando aparece ou desaparece
  useEffect(() => {
    if (visible) {
      // Animação de entrada
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animação de saída
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 300,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  // Função que fecha o modal e reseta todos os estados
  const handleClose = () => {
    // Reset completo: volta para a primeira etapa e limpa campos
    setStep(1);
    setEmail('');
    setCode(['', '', '', '']);
    setNewPassword('');
    setConfirmPassword('');
    onClose();
  };

  // Função que avança para a próxima etapa do fluxo
  const handleNext = () => {
    if (step < 3) {
      // Animação de transição entre etapas
      Animated.sequence([
        Animated.timing(contentFadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(contentFadeAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Avança para a próxima etapa após animação
      setTimeout(() => {
        setStep(step + 1);
      }, 150);
    } else {
      // Na última etapa, fecha o modal (lógica de redefinição seria implementada aqui)
      handleClose();
    }
  };

  // Função que renderiza o conteúdo específico de cada etapa
  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.title}>Esqueceu sua senha</Text>
            <Text style={styles.text}>
              Digite seu e-mail para o processo de verificação, enviaremos um código de 4 dígitos.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.title}>Digite o código de 4 dígitos</Text>
            <Text style={styles.text}>
              Digite o código de 4 dígitos que você recebeu no e-mail.
            </Text>
            <View style={styles.codeContainer}>
              {code.map((digit, index) => (
                <TextInput
                  key={index}
                  style={styles.codeInput}
                  maxLength={1}
                  keyboardType="number-pad"
                  value={digit}
                  onChangeText={(text) => {
                    const newCode = [...code];
                    newCode[index] = text;
                    setCode(newCode);
                  }}
                />
              ))}
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.title}>Criar nova senha</Text>
            <Text style={styles.text}>
              Defina uma nova senha para acessar sua conta.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Nova senha"
              placeholderTextColor="#999"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirmar nova senha"
              placeholderTextColor="#999"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </>
        );
    }
  };

  return (
    <Modal visible={visible} animationType="none" transparent>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={styles.overlayTouchable} />
        </TouchableWithoutFeedback>
        
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <Animated.View 
            style={[
              styles.modal, 
              { 
                transform: [{ translateY: slideAnim }] 
              }
            ]}
          >
            <Animated.View style={{ opacity: contentFadeAnim }}>
              {renderStepContent()}
            </Animated.View>
            <TouchableOpacity style={styles.button} onPress={handleNext}>
              <Text style={styles.buttonText}>
                {step < 3 ? 'Continuar' : 'Atualizar Senha'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleClose}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
          </Animated.View>
        </KeyboardAvoidingView>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'flex-end',
  },
  overlayTouchable: {
    flex: 1,
  },
  keyboardContainer: {
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: '80%',
    minHeight: 300,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  text: {
    fontSize: 14,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f4f4f4',
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    color: '#000',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  button: {
    backgroundColor: '#D97904',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  cancelText: {
    textAlign: 'center',
    marginTop: 14,
    color: '#999',
  },
  codeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  codeInput: {
    backgroundColor: '#f4f4f4',
    padding: 14,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 18,
    width: 50,
    color: '#000',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
});
