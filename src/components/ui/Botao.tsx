import { cva, type VariantProps } from 'class-variance-authority';
import { Pressable } from 'react-native';

import { ClasseDeTextoContext } from '@/components/ui/Texto';
import { cn } from '@/lib/utils';

export const variantesDeBotao = cva('flex-row items-center justify-center gap-2 rounded-md', {
  variants: {
    variante: {
      principal: 'bg-primary active:bg-primary/90',
      secundario: 'bg-secondary active:bg-secondary/80',
      contorno: 'border-border bg-background active:bg-accent border',
      fantasma: 'active:bg-accent',
      destrutivo: 'bg-destructive active:bg-destructive/90',
    },
    tamanho: {
      padrao: 'h-11 px-4',
      pequeno: 'h-9 px-3',
      grande: 'h-12 px-6',
    },
  },
  defaultVariants: { variante: 'principal', tamanho: 'padrao' },
});

export const variantesDoTextoDoBotao = cva('text-base font-medium', {
  variants: {
    variante: {
      principal: 'text-primary-foreground',
      secundario: 'text-secondary-foreground',
      contorno: 'text-foreground',
      fantasma: 'text-foreground',
      destrutivo: 'text-primary-foreground',
    },
  },
  defaultVariants: { variante: 'principal' },
});

type PropsDoBotao = React.ComponentProps<typeof Pressable> & VariantProps<typeof variantesDeBotao>;

export function Botao({ className, variante, tamanho, disabled, ...props }: PropsDoBotao) {
  return (
    <ClasseDeTextoContext.Provider value={variantesDoTextoDoBotao({ variante })}>
      <Pressable
        role="button"
        disabled={disabled ?? false}
        className={cn(variantesDeBotao({ variante, tamanho }), disabled && 'opacity-50', className)}
        {...props}
      />
    </ClasseDeTextoContext.Provider>
  );
}
