import * as InterruptorPrimitivo from '@rn-primitives/switch';

import { cn } from '@/lib/utils';

type PropsDoInterruptor = React.ComponentProps<typeof InterruptorPrimitivo.Root>;

export function Interruptor({ className, checked, disabled, ...props }: PropsDoInterruptor) {
  return (
    <InterruptorPrimitivo.Root
      checked={checked}
      disabled={disabled ?? false}
      className={cn(
        'h-7 w-12 flex-row items-center rounded-full px-0.5',
        checked ? 'bg-primary' : 'bg-input',
        disabled && 'opacity-50',
        className,
      )}
      {...props}
    >
      <InterruptorPrimitivo.Thumb
        className={cn(
          'bg-background size-6 rounded-full',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </InterruptorPrimitivo.Root>
  );
}
