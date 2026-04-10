export type VideoStatus = 'saved' | 'summarized' | 'downloaded';

export type Video = {
  id: string;
  url: string;
  title: string | null;
  thumbnail: string | null;
  created_at: string;
  status: VideoStatus;
  summary: string | null;
  tags: string[] | null;
  ai_notes: string | null;
  transcript: string | null;
  download_url: string | null;
  video_id: string | null;
};

export type Question = {
  id: string;
  video_id: string;
  question: string;
  answer: string | null;
  created_at: string;
};
