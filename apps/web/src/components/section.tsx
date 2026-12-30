import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SectionProps = {
    title: string;
    badge?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
};

/**
 * Pola card khas aplikasi: bingkai `bg-muted` dengan padding 1,
 * lalu header dan item di dalamnya memakai `bg-card`.
 * Jarak antar item memakai `space-y-1` (bukan border).
 */
export function Section({
    title,
    badge,
    children,
    className,
    bodyClassName,
}: SectionProps) {
    return (
        <div className={cn('w-full rounded-xl bg-muted p-1', className)}>
            <div className={cn('w-full space-y-1 rounded-lg', bodyClassName)}>
                <div className="flex h-10 items-center justify-between gap-2 rounded-lg bg-card px-3">
                    <p className="text-sm font-medium text-muted-foreground">
                        {title}
                    </p>
                    {badge}
                </div>

                {children}
            </div>
        </div>
    );
}

/** Kartu isi di dalam `Section` (sudut `rounded-lg`, background `bg-card`). */
export function SectionCard({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div className={cn('rounded-lg bg-card p-4', className)} {...props} />
    );
}

type SectionStatProps = ComponentProps<'div'> & {
    label: string;
    value: ReactNode;
    valueClassName?: string;
};

/** Kartu statistik kecil untuk grid 2–3 kolom di dalam `Section`. */
export function SectionStat({
    label,
    value,
    className,
    valueClassName,
    ...props
}: SectionStatProps) {
    return (
        <div className={cn('rounded-lg bg-card p-3', className)} {...props}>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className={cn('mt-1 text-sm font-medium', valueClassName)}>
                {value}
            </p>
        </div>
    );
}

/** Tile ikon bulat (rounded-xl bg-muted) untuk baris list atau menu. */
export function SectionIcon({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted',
                className,
            )}
            {...props}
        />
    );
}
