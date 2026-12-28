export function JaggedFrame({
  className = '',
  stroke = 'rgba(255,255,255,0.9)',
  variant = 0,
}: {
  className?: string;
  stroke?: string;
  variant?: number;
}) {
  const paths = [
    'M 6 10 L 82 4 L 185 12 L 292 5 L 406 11 L 518 4 L 626 10 L 732 5 L 794 12 L 798 118 L 791 224 L 798 332 L 793 438 L 797 536 L 690 546 L 575 538 L 456 547 L 332 537 L 210 546 L 102 538 L 8 544 L 3 430 L 9 322 L 3 214 L 10 108 Z',
    'M 10 6 L 122 13 L 240 4 L 368 12 L 496 5 L 620 12 L 728 5 L 792 10 L 798 142 L 792 268 L 798 392 L 790 538 L 664 546 L 542 536 L 420 547 L 288 538 L 160 545 L 14 539 L 4 412 L 10 290 L 3 166 Z',
    'M 8 12 L 108 5 L 222 11 L 348 4 L 478 12 L 606 5 L 718 11 L 795 6 L 791 128 L 798 256 L 792 384 L 797 540 L 682 535 L 558 546 L 434 538 L 306 547 L 178 537 L 6 543 L 9 406 L 3 274 L 11 142 Z',
  ];
  return (
    <svg
      viewBox="0 0 800 550"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-[10px] h-[calc(100%+20px)] w-[calc(100%+20px)] ${className}`}
    >
      <path
        d={paths[variant % paths.length]}
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
