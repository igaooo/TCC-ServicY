/**
 * Fundo da Barra de Abas Genérico - Shim para Android e Web
 * 
 * Este é um componente "shim" (adaptador) para Android e Web, onde a barra
 * de abas geralmente é opaca (não tem efeito blur).
 * 
 * No iOS, o arquivo TabBarBackground.ios.tsx fornece um fundo com blur nativo.
 * Em outras plataformas, este arquivo é usado, que simplesmente retorna undefined,
 * permitindo que a barra de abas use seu estilo padrão (opaco).
 * 
 * O React Native automaticamente escolhe o arquivo correto baseado na plataforma:
 * - iOS: TabBarBackground.ios.tsx (com blur)
 * - Android/Web: TabBarBackground.tsx (sem blur, opaco)
 * 
 * Nota: Este padrão de arquivos específicos por plataforma (.ios.tsx, .android.tsx)
 * é uma feature do React Native/Expo chamada "platform-specific extensions".
 */

/**
 * Componente de Fundo da Barra de Abas (Genérico)
 * 
 * Retorna undefined para permitir que a barra de abas use seu estilo padrão.
 * Em Android e Web, a barra de abas é tipicamente opaca, então não precisa
 * de um componente de fundo customizado.
 * 
 * @returns undefined - permite estilo padrão da plataforma
 */
export default undefined;

/**
 * Hook para obter altura da barra de abas (Genérico)
 * 
 * Retorna 0 porque em Android e Web a barra de abas geralmente não requer
 * ajustes especiais de overflow como no iOS (onde o blur pode criar efeitos
 * visuais que precisam ser compensados).
 * 
 * Mantido para compatibilidade de API entre plataformas.
 * 
 * @returns 0 - não há overflow a considerar
 * 
 * @example
 * // Funciona em todas as plataformas:
 * const overflow = useBottomTabOverflow();
 * // iOS: retorna altura real da barra
 * // Android/Web: retorna 0
 */
export function useBottomTabOverflow() {
  return 0;
}
