import { Redirect, Stack } from 'expo-router';

import { useSessao } from '@/lib/sessao/SessaoProvider';
import { ENDERECO_DA_AREA } from '@/types/areas';

export default function LayoutDaEntrada() {
  const { perfilAtivo } = useSessao();
  if (perfilAtivo) return <Redirect href={ENDERECO_DA_AREA[perfilAtivo]} />;
  return (
    <Stack screenOptions={{ headerBackTitle: 'Voltar' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="paciente" options={{ title: 'Entrar como paciente' }} />
      <Stack.Screen name="credenciais" options={{ title: 'Entrar' }} />
    </Stack>
  );
}
