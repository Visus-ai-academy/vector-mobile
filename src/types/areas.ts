import type { Href } from 'expo-router';

import type { Perfil } from '@/lib/api/contrato';

export const NOME_DO_PERFIL: Record<Perfil, string> = {
  paciente: 'Paciente',
  profissional: 'Profissional',
  gestor: 'Gestor',
};

export const ENDERECO_DA_AREA: Record<Perfil, Href> = {
  paciente: '/(paciente)',
  profissional: '/(profissional)',
  gestor: '/(gestor)',
};

export const ENDERECO_DA_ENTRADA: Href = '/(entrada)';
