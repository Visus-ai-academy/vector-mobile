import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Só a configuração de push: como o aviso aparece com o app aberto e o canal do Android.
 * O registro do token do aparelho no Vector entra com a rota de identidade (PLANO_APP_VECTOR §6.5).
 */
export function configurarNotificacoes(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    void Notifications.setNotificationChannelAsync('avisos', {
      name: 'Avisos',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
