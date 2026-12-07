import * as React from 'react'
import { AlertDialog as AlertPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'
import { buttonVariants } from './button'

export const AlertDialog = AlertPrimitive.Root
export const AlertDialogTrigger = AlertPrimitive.Trigger

export function AlertDialogContent({ className, ...props }: React.ComponentProps<typeof AlertPrimitive.Content>) {
  return (
    <AlertPrimitive.Portal>
      <AlertPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <AlertPrimitive.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl border bg-card p-6 text-card-foreground shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          className,
        )}
        {...props}
      />
    </AlertPrimitive.Portal>
  )
}

export const AlertDialogTitle = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Title>) => (
  <AlertPrimitive.Title className={cn('text-lg font-semibold', className)} {...p} />
)
export const AlertDialogDescription = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Description>) => (
  <AlertPrimitive.Description className={cn('text-sm text-muted-foreground', className)} {...p} />
)
export const AlertDialogFooter = ({ className, ...p }: React.ComponentProps<'div'>) => (
  <div className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...p} />
)
export const AlertDialogCancel = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Cancel>) => (
  <AlertPrimitive.Cancel className={cn(buttonVariants({ variant: 'outline' }), className)} {...p} />
)
export const AlertDialogAction = ({ className, ...p }: React.ComponentProps<typeof AlertPrimitive.Action>) => (
  <AlertPrimitive.Action className={cn(buttonVariants({ variant: 'destructive' }), className)} {...p} />
)
