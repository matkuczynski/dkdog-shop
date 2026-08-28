import { FlaskConical, Leaf, Wind } from 'lucide-react';

const benefits = [
    { icon: Leaf, label: ['100%', 'Naturalne'] },
    { icon: Wind, label: ['Suszone', 'Powietrznie'] },
    { icon: FlaskConical, label: ['Bez', 'Konserwantów'] },
];

export default function BenefitRow({ className = 'max-w-[460px]' }: { className?: string }) {
    return (
        <div className={`mx-auto grid grid-cols-[1fr_1px_1fr_1px_1fr] items-center ${className}`}>
            {benefits.map(({ icon: Icon, label }, index) => (
                <div key={label.join()} className="contents">
                    {index > 0 && <span aria-hidden="true" className="bg-line-strong h-11" />}
                    <div className="text-ink-500 flex flex-col items-center gap-2">
                        <Icon size={20} strokeWidth={1.5} />
                        <p className="tracking-caps text-center text-[10.5px] leading-[1.7] uppercase">
                            {label[0]}
                            <br />
                            {label[1]}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}
