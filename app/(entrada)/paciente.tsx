import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ScrollView } from 'react-native';

import { CampoDoFormulario } from '@/components/shared/CampoDoFormulario';
import { EstadoDeErro } from '@/components/shared/EstadoDeErro';
import { Botao } from '@/components/ui/Botao';
import { Texto } from '@/components/ui/Texto';
import { useEntrada } from '@/hooks/useEntrada';
import { mensagemParaOUsuario } from '@/lib/api/erros';
import {
  type CamposDoPaciente,
  type DadosDoPaciente,
  FormularioDoPaciente,
} from '@/lib/validacao/entrada';
import { mascararCpf, mascararData } from '@/lib/validacao/mascaras';

export default function EntradaDoPaciente() {
  const { control, handleSubmit } = useForm<CamposDoPaciente, unknown, DadosDoPaciente>({
    resolver: zodResolver(FormularioDoPaciente),
    defaultValues: { cpf: '', dataDeNascimento: '' },
  });
  const entrada = useEntrada();

  const enviar = handleSubmit((dados) =>
    entrada.mutate({
      perfil: 'paciente',
      caminho: '/identidade/paciente/identificar',
      corpo: { cpf: dados.cpf, data_nascimento: dados.dataDeNascimento },
    }),
  );

  return (
    <ScrollView className="bg-background flex-1" contentContainerClassName="gap-4 p-6">
      <CampoDoFormulario
        control={control}
        nome="cpf"
        rotulo="CPF"
        mascara={mascararCpf}
        keyboardType="number-pad"
        placeholder="000.000.000-00"
      />
      <CampoDoFormulario
        control={control}
        nome="dataDeNascimento"
        rotulo="Data de nascimento"
        mascara={mascararData}
        keyboardType="number-pad"
        placeholder="DD/MM/AAAA"
      />
      {entrada.isError ? <EstadoDeErro mensagem={mensagemParaOUsuario(entrada.error)} /> : null}
      {entrada.etapaPendente ? (
        <Texto variante="secundario">
          Dados conferidos. A etapa de verificação ainda não está disponível nesta versão.
        </Texto>
      ) : null}
      <Botao onPress={() => void enviar()} disabled={entrada.isPending}>
        <Texto>{entrada.isPending ? 'Enviando' : 'Continuar'}</Texto>
      </Botao>
    </ScrollView>
  );
}
