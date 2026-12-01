import '@/global.css';

import * as Sentry from '@sentry/react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { TelaDeBloqueio } from '@/components/shared/TelaDeBloqueio';
import { useBloqueioDoApp } from '@/hooks/useBloqueioDoApp';
import { criarClienteDeConsultas } from '@/lib/api/consultas';
import { lerAmbiente } from '@/lib/config/ambiente';
import { configurarNotificacoes } from '@/lib/notificacoes';
import { iniciarObservabilidade } from '@/lib/observabilidade';
import { SessaoProvider, useSessao } from '@/lib/sessao/SessaoProvider';
import { TEMA_DA_NAVEGACAO } from '@/lib/tema';

// Falha cedo, na abertura, se faltar variável de ambiente.
iniciarObservabilidade(lerAmbiente());
configurarNotificacoes();
void SplashScreen.preventAutoHideAsync();

function Navegacao() {
  const { carregando, perfisAutenticados, semLogin } = useSessao();
  const { bloqueado, pedirDesbloqueio } = useBloqueioDoApp(
    !carregando && !semLogin && perfisAutenticados.length > 0,
  );

  useEffect(() => {
    if (!carregando) void SplashScreen.hideAsync();
  }, [carregando]);

  return (
    <View className="flex-1">
      <Stack screenOptions={{ headerShown: false }} />
      {bloqueado ? <TelaDeBloqueio aoDesbloquear={pedirDesbloqueio} /> : null}
    </View>
  );
}

function LayoutRaiz() {
  const { colorScheme } = useColorScheme();
  const [clienteDeConsultas] = useState(criarClienteDeConsultas);
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <SessaoProvider>
        <ThemeProvider value={TEMA_DA_NAVEGACAO[colorScheme === 'dark' ? 'escuro' : 'claro']}>
          <StatusBar style="auto" />
          <Navegacao />
        </ThemeProvider>
      </SessaoProvider>
    </QueryClientProvider>
  );
}

export default Sentry.wrap(LayoutRaiz);
