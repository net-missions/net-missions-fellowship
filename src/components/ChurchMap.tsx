import { church } from '@/content/church';

const ChurchMap = ({ className }: { className: string }) => (
  <iframe title="Map to the church" src={church.mapEmbedUrl} loading="lazy" className={`block w-full rounded-2xl border-0 bg-foreground/[0.06] ${className}`} />
);

export default ChurchMap;
