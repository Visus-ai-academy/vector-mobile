import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/ui/Botao';
import { Interruptor } from '@/components/ui/Interruptor';
import { Rotulo } from '@/components/ui/Rotulo';
import { Texto } from '@/components/ui/Texto';
import { PERFIS } from '@/lib/api/contrato';
import { modoDeDesenvolvimentoDisponivel } from '@/lib/config/modoDeDesenvolvimento';
import { useSessao } from '@/lib/sessao/SessaoProvider';
import { NOME_DO_PERFIL } from '@/types/areas';

export default function Entrada() {
  return (
    <SafeAreaView className="bg-background flex-1">
      <View className="flex-1 justify-center gap-3 px-6">
        <Texto variante="titulo" className="mb-6 text-center">
          Vector
        </Texto>
        <Botao testID="entrar-paciente" onPress={() => router.push('/(entrada)/paciente')}>
          <Texto>Entrar como paciente</Texto>
        </Botao>
        <Botao
          testID="entrar-profissional"
          variante="contorno"
          onPress={() =>
            router.push({ pathname: '/(entrada)/credenciais', params: { perfil: 'profissional' } })
          }
        >
          <Texto>Entrar como profissional</Texto>
        </Botao>
        <Botao
          testID="entrar-gestor"
          variante="contorno"
          onPress={() =>
            router.push({ pathname: '/(entrada)/credenciais', params: { perfil: 'gestor' } })
          }
        >
          <Texto>Entrar como gestor</Texto>
        </Botao>
      </View>
      {/* `__DEV__` literal: o Metro troca por false no build de produção e remove o bloco. */}
      {__DEV__ && modoDeDesenvolvimentoDisponivel() ? <ModoDeDesenvolvimento /> : null}
    </SafeAreaView>
  );
}

/** Só em __DEV__: abre cada área sem login, para navegar pela estrutura. */
function ModoDeDesenvolvimento() {
  const { abrirSemLogin } = useSessao();
  const [ligado, setLigado] = useState(false);
  return (
    <View className="border-border gap-3 border-t px-6 py-4">
      <View className="flex-row items-center justify-between">
        <Rotulo nativeID="rotulo-modo-dev">Modo de desenvolvimento</Rotulo>
        <Interruptor
          aria-labelledby="rotulo-modo-dev"
          checked={ligado}
          onCheckedChange={setLigado}
        />
      </View>
      {ligado
        ? PERFIS.map((perfil) => (
            <Botao
              key={perfil}
              variante="secundario"
              tamanho="pequeno"
              onPress={() => abrirSemLogin(perfil)}
            >
              <Texto>{`Abrir área: ${NOME_DO_PERFIL[perfil]}`}</Texto>
            </Botao>
          ))
        : null}
    </View>
  );
}
