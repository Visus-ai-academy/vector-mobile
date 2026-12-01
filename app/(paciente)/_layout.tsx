import { CalendarDays, CircleUser, ClipboardList, FileText, House } from 'lucide-react-native';

import { AbasDaArea } from '@/components/shared/AbasDaArea';

export default function LayoutDoPaciente() {
  return (
    <AbasDaArea
      perfil="paciente"
      abas={[
        { rota: 'index', titulo: 'Início', Icone: House },
        { rota: 'agenda', titulo: 'Agenda', Icone: CalendarDays },
        { rota: 'documentos', titulo: 'Documentos', Icone: FileText },
        { rota: 'tratamentos', titulo: 'Tratamentos', Icone: ClipboardList },
        { rota: 'conta', titulo: 'Conta', Icone: CircleUser },
      ]}
    />
  );
}
