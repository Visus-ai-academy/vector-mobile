import { cva, type VariantProps } from 'class-variance-authority';
import { createContext, useContext } from 'react';
import { Text } from 'react-native';

import { cn } from '@/lib/utils';

/** Classe de texto herdada de um container (ex.: o Botao define a cor do texto dentro dele). */
export const ClasseDeTextoContext = createContext<string | undefined>(undefined);

export const variantesDeTexto = cva('text-foreground text-base', {
  variants: {
    variante: {
      padrao: '',
      titulo: 'text-2xl font-semibold tracking-tight',
      subtitulo: 'text-lg font-semibold',
      secundario: 'text-muted-foreground text-sm',
      erro: 'text-destructive text-sm',
    },
  },
  defaultVariants: { variante: 'padrao' },
});

type PropsDoTexto = React.ComponentProps<typeof Text> & VariantProps<typeof variantesDeTexto>;

export function Texto({ className, variante, ...props }: PropsDoTexto) {
  const classeHerdada = useContext(ClasseDeTextoContext);
  return (
    <Text
      className={cn(variantesDeTexto({ variante }), classeHerdada, className)}
      role={variante === 'titulo' ? 'heading' : undefined}
      {...props}
    />
  );
}
