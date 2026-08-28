import { Minus, Plus } from 'lucide-react';

interface QtyStepperProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    label?: string;
    size?: 'md' | 'sm';
}

export default function QtyStepper({ value, onChange, min = 1, max = 99, label = 'Ilość', size = 'md' }: QtyStepperProps) {
    const buttonClass =
        size === 'sm'
            ? 'grid h-[38px] w-[34px] place-items-center text-ink-500 hover:text-ink-900 disabled:opacity-40'
            : 'grid h-[44px] w-10 place-items-center text-ink-500 hover:text-ink-900 disabled:opacity-40';

    return (
        <div
            className={`bg-paper inline-flex items-center rounded-full border ${size === 'sm' ? 'border-line' : 'border-line-strong'}`}
            role="group"
            aria-label={label}
        >
            <button
                type="button"
                aria-label="Zmniejsz ilość"
                disabled={value <= min}
                onClick={() => onChange(Math.max(min, value - 1))}
                className={`${buttonClass} rounded-l-full`}
            >
                <Minus size={size === 'sm' ? 13 : 15} strokeWidth={1.5} />
            </button>
            <span aria-live="polite" className={`text-ink-900 text-center ${size === 'sm' ? 'w-6 text-[14px]' : 'w-7 text-[15px]'}`}>
                {value}
            </span>
            <button
                type="button"
                aria-label="Zwiększ ilość"
                disabled={value >= max}
                onClick={() => onChange(Math.min(max, value + 1))}
                className={`${buttonClass} rounded-r-full`}
            >
                <Plus size={size === 'sm' ? 13 : 15} strokeWidth={1.5} />
            </button>
        </div>
    );
}
