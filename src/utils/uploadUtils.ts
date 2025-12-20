/**
 * Utilitários para upload de arquivos
 * 
 * Funções auxiliares para fazer upload de imagens, áudios e arquivos
 * para o Firebase Storage (ou outro serviço de armazenamento).
 */

import * as FileSystem from 'expo-file-system';

/**
 * Faz upload de um arquivo para o Firebase Storage
 * Por enquanto, retorna a URI local. Em produção, deve fazer upload para Storage.
 * 
 * @param uri - URI local do arquivo
 * @param tipo - Tipo do arquivo: 'imagem', 'audio', 'arquivo'
 * @returns URL do arquivo após upload
 */
export const fazerUploadArquivo = async (
  uri: string,
  tipo: 'imagem' | 'audio' | 'arquivo'
): Promise<string> => {
  // TODO: Implementar upload real para Firebase Storage
  // Por enquanto, retorna a URI local
  // Em produção, deve:
  // 1. Criar referência no Firebase Storage
  // 2. Fazer upload do arquivo
  // 3. Obter URL de download
  // 4. Retornar URL
  
  return uri;
};

/**
 * Converte arquivo para base64 (para armazenamento temporário)
 */
export const converterParaBase64 = async (uri: string): Promise<string> => {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `data:image/jpeg;base64,${base64}`;
  } catch (error) {
    console.error('Erro ao converter para base64:', error);
    throw error;
  }
};

