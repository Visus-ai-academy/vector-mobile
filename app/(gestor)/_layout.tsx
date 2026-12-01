import { usePreventScreenCapture } from 'expo-screen-capture';
import { Banknote, CalendarDays, LayoutDashboard, Users } from 'lucide-react-native';

import { AbasDaArea } from '@/components/shared/AbasDaArea';

export default function LayoutDoGestor() {
  // Área inteira com captura de tela bloqueada (PLANO_APP_VECTOR §8.2).
  usePreventScreenCapture('area-gestor');
  return (
    <AbasDaArea
      perfil="gestor"
      abas={[
        { rota: 'index', titulo: 'Início', Icone: LayoutDashboard },
        { rota: 'agenda', titulo: 'Agenda', Icone: CalendarDays },
        { rota: 'financeiro', titulo: 'Financeiro', Icone: Banknote },
        { rota: 'pacientes', titulo: 'Pacientes', Icone: Users },
      ]}
    />
  );
}
