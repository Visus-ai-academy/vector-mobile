import { TextInput } from 'react-native';

import { cn } from '@/lib/utils';

type PropsDoCampo = React.ComponentProps<typeof TextInput> & { invalido?: boolean };

export function Campo({ className, invalido = false, editable, ...props }: PropsDoCampo) {
  return (
    <TextInput
      editable={editable ?? true}
      aria-invalid={invalido}
      className={cn(
        'border-input bg-background text-foreground placeholder:text-muted-foreground h-11 w-full rounded-md border px-3 text-base',
        invalido && 'border-destructive',
        editable === false && 'opacity-50',
        className,
      )}
      {...props}
    />
  );
}
