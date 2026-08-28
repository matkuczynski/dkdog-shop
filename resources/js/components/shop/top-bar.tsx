export default function TopBar() {
    const items = ['Świat gryzaków i przysmaków', '100% naturalne', 'Polski producent'];

    return (
        <div className="bg-ink-900 text-cream-300">
            <p className="tracking-caps mx-auto flex max-w-[1160px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-6 py-[9px] text-center text-[10.5px] font-medium uppercase">
                {items.map((item) => (
                    <span key={item} className="flex items-center gap-3">
                        {item}
                        <span aria-hidden="true" className="opacity-40">
                            ·
                        </span>
                    </span>
                ))}
                <span className="text-ochre-500">Darmowa dostawa od 149 zł</span>
            </p>
        </div>
    );
}
