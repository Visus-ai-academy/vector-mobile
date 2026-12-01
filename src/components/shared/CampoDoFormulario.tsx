import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form';
import { View } from 'react-native';

import { Campo } from '@/components/ui/Campo';
import { Rotulo } from '@/components/ui/Rotulo';
import { Texto } from '@/components/ui/Texto';

type PropsDoCampo = Omit<React.ComponentProps<typeof Campo>, 'value' | 'onChangeText' | 'onBlur'>;

interface PropsDoCampoDoFormulario<T extends FieldValues> extends PropsDoCampo {
  control: Control<T>;
  nome: FieldPath<T>;
  rotulo: string;
  mascara?: (texto: string) => string;
}

/** Rótulo, campo e mensagem de erro ligados ao React Hook Form. */
export function CampoDoFormulario<T extends FieldValues>({
  control,
  nome,
  rotulo,
  mascara,
  ...props
}: PropsDoCampoDoFormulario<T>) {
  const idDoRotulo = `rotulo-${nome}`;
  return (
    <Controller
      control={control}
      name={nome}
      render={({ field, fieldState }) => (
        <View className="gap-1.5">
          <Rotulo nativeID={idDoRotulo}>{rotulo}</Rotulo>
          <Campo
            aria-labelledby={idDoRotulo}
            value={field.value ?? ''}
            onBlur={field.onBlur}
            onChangeText={(texto) => field.onChange(mascara ? mascara(texto) : texto)}
            invalido={fieldState.invalid}
            {...props}
          />
          {fieldState.error?.message ? (
            <Texto variante="erro">{fieldState.error.message}</Texto>
          ) : null}
        </View>
      )}
    />
  );
}
