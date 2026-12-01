import { TelaProvisoria } from '@/components/shared/TelaProvisoria';
import { useProtecaoDeTelaEmFoco } from '@/hooks/useProtecaoDeTela';

export default function DocumentosDoPaciente() {
  // Documentos do paciente: captura de tela bloqueada enquanto a aba está aberta.
  useProtecaoDeTelaEmFoco('documentos-do-paciente');
  return <TelaProvisoria perfil="paciente" titulo="Documentos" />;
}
