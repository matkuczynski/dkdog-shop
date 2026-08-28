import { Minus, Plus } from 'lucide-react';

interface QtyStepperProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    label?: string;
}

export default function QtyStepper({ value, onChange, min = 1, max = 99, label = 'Ilość' }: QtyStepperProps) {
    return (
        <div className="border-line-strong bg-paper inline-flex items-center rounded-full border" role="group" aria-label={label}>
            <button
                type="button"
                aria-label="Zmniejsz ilość"
                disabled={value <= min}
                onClick={() => onChange(Math.max(min, value - 1))}
                className="text-ink-500 hover:text-ink-900 grid h-[44px] w-10 place-items-center rounded-l-full disabled:opacity-40"
            >
                <Minus size={15} strokeWidth={1.5} />
            </button>
            <span aria-live="polite" className="text-ink-900 w-7 text-center text-[15px]">
                {value}
            </span>
            <button
                type="button"
                aria-label="Zwiększ ilość"
                disabled={value >= max}
                onClick={() => onChange(Math.min(max, value + 1))}
                className="text-ink-500 hover:text-ink-900 grid h-[44px] w-10 place-items-center rounded-r-full disabled:opacity-40"
            >
                <Plus size={15} strokeWidth={1.5} />
            </button>
        </div>
    );
}
