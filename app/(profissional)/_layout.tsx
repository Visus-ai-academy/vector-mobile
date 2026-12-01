import { usePreventScreenCapture } from 'expo-screen-capture';
import { CalendarCheck, CalendarDays, ListTodo, Wallet } from 'lucide-react-native';

import { AbasDaArea } from '@/components/shared/AbasDaArea';

export default function LayoutDoProfissional() {
  // Área inteira com captura de tela bloqueada (PLANO_APP_VECTOR §8.2).
  usePreventScreenCapture('area-profissional');
  return (
    <AbasDaArea
      perfil="profissional"
      abas={[
        { rota: 'index', titulo: 'Hoje', Icone: CalendarCheck },
        { rota: 'agenda', titulo: 'Agenda', Icone: CalendarDays },
        { rota: 'pendencias', titulo: 'Pendências', Icone: ListTodo },
        { rota: 'repasse', titulo: 'Repasse', Icone: Wallet },
      ]}
    />
  );
}
