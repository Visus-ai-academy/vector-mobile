import * as RotuloPrimitivo from '@rn-primitives/label';

import { cn } from '@/lib/utils';

type PropsDoRotulo = React.ComponentProps<typeof RotuloPrimitivo.Text>;

export function Rotulo({ className, ...props }: PropsDoRotulo) {
  return (
    <RotuloPrimitivo.Root>
      <RotuloPrimitivo.Text
        className={cn('text-foreground text-sm font-medium', className)}
        {...props}
      />
    </RotuloPrimitivo.Root>
  );
}
