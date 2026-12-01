import { zodResolver } from '@hookform/resolvers/zod';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useForm } from 'react-hook-form';
import { ScrollView } from 'react-native';

import { CampoDoFormulario } from '@/components/shared/CampoDoFormulario';
import { EstadoDeErro } from '@/components/shared/EstadoDeErro';
import { Botao } from '@/components/ui/Botao';
import { Texto } from '@/components/ui/Texto';
import { useEntrada } from '@/hooks/useEntrada';
import { mensagemParaOUsuario } from '@/lib/api/erros';
import { type CamposDeCredenciais, FormularioDeCredenciais } from '@/lib/validacao/entrada';
import { NOME_DO_PERFIL } from '@/types/areas';

/** Formulário comum ao profissional e ao gestor; o servidor decide o perfil pelo e-mail. */
export default function EntradaPorCredenciais() {
  const parametros = useLocalSearchParams<{ perfil?: string }>();
  const perfil = parametros.perfil === 'gestor' ? 'gestor' : 'profissional';
  const { control, handleSubmit } = useForm<CamposDeCredenciais>({
    resolver: zodResolver(FormularioDeCredenciais),
    defaultValues: { email: '', senha: '' },
  });
  const entrada = useEntrada();

  const enviar = handleSubmit((dados) =>
    entrada.mutate({
      perfil,
      caminho: '/identidade/credenciais/entrar',
      corpo: { email: dados.email, senha: dados.senha, perfil_escolhido: perfil },
    }),
  );

  return (
    <ScrollView className="bg-background flex-1" contentContainerClassName="gap-4 p-6">
      <Stack.Screen options={{ title: `Entrar como ${NOME_DO_PERFIL[perfil].toLowerCase()}` }} />
      <CampoDoFormulario
        control={control}
        nome="email"
        rotulo="E-mail"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
      />
      <CampoDoFormulario
        control={control}
        nome="senha"
        rotulo="Senha"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
      />
      {entrada.isError ? <EstadoDeErro mensagem={mensagemParaOUsuario(entrada.error)} /> : null}
      {entrada.etapaPendente ? (
        <Texto variante="secundario">
          Senha conferida. O segundo fator ainda não está disponível nesta versão.
        </Texto>
      ) : null}
      <Botao onPress={() => void enviar()} disabled={entrada.isPending}>
        <Texto>{entrada.isPending ? 'Enviando' : 'Entrar'}</Texto>
      </Botao>
    </ScrollView>
  );
}
