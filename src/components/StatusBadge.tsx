import type { VideoStatus } from '@/types/video';

type Props = {
  status: VideoStatus;
};

const STYLES: Record<VideoStatus, string> = {
  saved: 'bg-gray-600/80 text-gray-100',
  summarized: 'bg-blue-600/80 text-white',
  downloaded: 'bg-green-600/80 text-white',
};

const LABELS: Record<VideoStatus, string> = {
  saved: 'Saved',
  summarized: 'Summarized',
  downloaded: 'Downloaded',
};

export default function StatusBadge({ status }: Props) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm backdrop-blur-sm ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
