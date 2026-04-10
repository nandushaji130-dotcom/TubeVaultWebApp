import { Badge } from '@/components/ui/Badge';

interface StatusBadgeProps {
  status: 'saved' | 'summarized' | 'downloaded';
}

const statusConfig = {
  saved: { variant: 'secondary' as const, label: 'Saved' },
  summarized: { variant: 'default' as const, label: 'Summarized' },
  downloaded: { variant: 'default' as const, label: 'Downloaded' },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
