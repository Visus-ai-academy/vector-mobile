import type { Perfil } from '@/lib/api/contrato';

export const NOME_DO_PERFIL: Record<Perfil, string> = {
  paciente: 'Paciente',
  profissional: 'Profissional',
  gestor: 'Gestor',
};
