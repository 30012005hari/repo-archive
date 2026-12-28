export interface ChapterNode {
  id: string;
  label: string;
}

export function WaypointRail({
  chapters,
  activeId,
  onSelect,
}: {
  chapters: ChapterNode[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <aside
      aria-label="Chapter timeline"
      className="fixed right-3 md:right-5 top-1/2 -translate-y-1/2 z-30 hidden sm:flex flex-col items-end gap-5 select-none pointer-events-none"
    >
      <div className="absolute right-[4.5px] top-2 bottom-2 w-px bg-white/25 pointer-events-none" />
      {chapters.map((ch) => {
        const active = ch.id === activeId;
        return (
          <button
            key={ch.id}
            type="button"
            onClick={() => onSelect(ch.id)}
            title={ch.label}
            aria-label={`Jump to ${ch.label}`}
            className="group relative flex items-center gap-2.5 cursor-pointer bg-transparent border-0 p-0 focus:outline-none pointer-events-auto"
          >
            <span
              className={`font-mono-tech text-[10.5px] uppercase tracking-[0.12em] px-2 py-0.5 bg-[#0e1212]/90 border border-white/15 shadow-lg transition-all duration-200 pointer-events-none ${
                active
                  ? 'text-[#f78522] opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 font-bold'
                  : 'text-white/85 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0'
              }`}
            >
              {ch.label}
            </span>
            <span
              className={`h-[4px] rounded-full transition-all duration-250 ${
                active ? 'w-7 bg-[#f78522]' : 'w-4 bg-[#a9b3a8]/45 group-hover:w-6 group-hover:bg-white/80'
              }`}
            />
            <span
              className={`relative z-10 w-[10px] h-[10px] transition-all duration-250 ${
                active
                  ? 'bg-[#f78522] outline outline-2 outline-offset-2 outline-[#f78522]/60 scale-110'
                  : 'bg-[#d8ddd7] group-hover:bg-white'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}
