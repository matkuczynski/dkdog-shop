import { ReactNode } from 'react';

interface FieldProps {
    label: string;
    htmlFor: string;
    error?: string;
    optional?: boolean;
    children: ReactNode;
}

export const inputClass =
    'w-full rounded-md border bg-paper px-3.5 py-3 text-[15.5px] text-ink-700 placeholder:text-ink-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500';

export function fieldBorder(hasError: boolean): string {
    return hasError ? 'border-danger' : 'border-line-input';
}

export default function Field({ label, htmlFor, error, optional = false, children }: FieldProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={htmlFor} className="tracking-label text-ink-500 text-xs font-medium uppercase">
                {label}
                {optional && <span className="ml-1 normal-case">(opcjonalnie)</span>}
            </label>
            {children}
            {error && (
                <p id={`${htmlFor}-error`} className="text-danger text-[13px]">
                    {error}
                </p>
            )}
        </div>
    );
}
