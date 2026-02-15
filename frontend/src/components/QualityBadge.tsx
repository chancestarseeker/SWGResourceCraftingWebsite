interface Props {
  quality: string;
}

export default function QualityBadge({ quality }: Props) {
  const q = quality.toUpperCase();
  let className = 'text-xs font-bold px-2 py-0.5 rounded ';

  if (q === 'HQ') className += 'bg-hq/20 text-hq';
  else if (q === 'LQ') className += 'bg-lq/20 text-lq';
  else if (q === 'MIXED') className += 'bg-mixed/20 text-mixed';
  else return null;

  return <span className={className}>{q}</span>;
}
