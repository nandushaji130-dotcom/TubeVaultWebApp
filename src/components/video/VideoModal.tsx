'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Video } from '@/types/video';
import AISummaryPanel from './AISummaryPanel';
import QAPanel from './QAPanel';

type Props = {
  video: Video | null;
  onClose: () => void;
  onChanged: () => void | Promise<void>;
};

type TabKind = 'summary' | 'qa';

export default function VideoModal({ video, onClose, onChanged }: Props) {
  const [activeTab, setActiveTab] = useState<TabKind>('summary');

  return (
    <AnimatePresence>
      {video && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-0"
          >
            <div className="bg-white rounded-md overflow-hidden shadow-medium w-full max-w-4xl max-h-[90vh] flex flex-col">
              {/* YouTube Embed */}
              <div className="relative w-full aspect-video bg-black overflow-hidden">
                <iframe
                  width="100%"
                  height="100%"
                  src={`https://www.youtube.com/embed/${video.video_id}`}
                  title={video.title ?? 'Video'}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
                {/* Close Button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 bg-white hover:bg-uber-chip rounded-md p-2 transition-colors z-10 shadow-float"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4 text-black" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-border bg-white">
                <button
                  onClick={() => setActiveTab('summary')}
                  className={`flex-1 py-3.5 px-4 text-[14px] font-medium border-b-2 transition-colors ${
                    activeTab === 'summary'
                      ? 'border-black text-black'
                      : 'border-transparent text-uber-muted hover:text-black'
                  }`}
                >
                  Summary
                </button>
                <button
                  onClick={() => setActiveTab('qa')}
                  className={`flex-1 py-3.5 px-4 text-[14px] font-medium border-b-2 transition-colors ${
                    activeTab === 'qa'
                      ? 'border-black text-black'
                      : 'border-transparent text-uber-muted hover:text-black'
                  }`}
                >
                  Q&A
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto bg-white">
                <div className="p-5">
                  {activeTab === 'summary' && (
                    <AISummaryPanel video={video} onUpdated={onChanged} />
                  )}
                  {activeTab === 'qa' && <QAPanel video={video} />}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
