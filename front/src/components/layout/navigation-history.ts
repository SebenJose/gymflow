// history.length conta entradas de outros sites (aba nova) e replace() não cria entrada, então
// nenhum dos dois diz se há uma página anterior do app. A Navigation API diz: canGoBack só
// considera entradas contíguas da mesma origem. Em navegador sem a API, o chamador cai no
// fallback (início), que é o comportamento seguro.
export function hasInternalHistory(): boolean {
  if (!('navigation' in window)) return false;
  const { navigation } = window;
  return (
    typeof navigation === 'object' &&
    navigation !== null &&
    'canGoBack' in navigation &&
    navigation.canGoBack === true
  );
}
