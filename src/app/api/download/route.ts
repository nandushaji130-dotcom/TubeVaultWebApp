import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { spawn, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';

export const runtime = 'nodejs';

/**
 * Download API — streams yt-dlp progress via Server-Sent Events (SSE).
 *
 * GET  /api/download?videoId=...&video_id=...  → SSE stream with progress
 * POST /api/download { videoId, video_id }     → JSON (non-streaming fallback)
 */

const DOWNLOADS_DIR = path.join(process.cwd(), 'public', 'downloads');

// ── Binary resolution ──

function firstExisting(candidates: string[]): string | null {
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return null;
}

function findBinary(name: string): string {
  const envKey = name === 'yt-dlp' ? 'YT_DLP_PATH' : 'FFMPEG_PATH';
  const fromEnv = process.env[envKey];
  if (fromEnv && fs.existsSync(fromEnv)) return fromEnv;

  try {
    const cmd = process.platform === 'win32' ? `where.exe ${name}` : `which ${name}`;
    const result = execSync(cmd, { encoding: 'utf-8', timeout: 5000 }).trim();
    if (result) return result.split(/\r?\n/)[0].trim();
  } catch { /* not on PATH */ }

  if (process.platform === 'win32') {
    const home = process.env.USERPROFILE || '';
    const exe = `${name}.exe`;
    const candidates = [
      path.join(home, 'AppData', 'Local', 'Microsoft', 'WinGet', 'Links', exe),
      ...['311', '312', '313'].flatMap((v) => [
        path.join(home, 'AppData', 'Local', 'Programs', 'Python', `Python${v}`, 'Scripts', exe),
        path.join(home, 'AppData', 'Roaming', 'Python', `Python${v}`, 'Scripts', exe),
      ]),
      `C:\\ProgramData\\chocolatey\\bin\\${exe}`,
    ];
    const hit = firstExisting(candidates);
    if (hit) return hit;
  }

  return name;
}

let _ytdlp: string | null = null;
let _ffmpeg: string | null = null;
function ytdlp(): string { if (!_ytdlp) _ytdlp = findBinary('yt-dlp'); return _ytdlp; }
function ffmpegBin(): string | null { if (_ffmpeg === null) _ffmpeg = findBinary('ffmpeg'); return _ffmpeg; }

// ── Args builder ──

function buildArgs(outputPath: string, youtubeUrl: string): string[] {
  const args = [
    '-f', 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best[height<=720]',
    '--merge-output-format', 'mp4',
    '--newline',               // yt-dlp prints each progress line on its own line
    '-o', outputPath,
    '--no-playlist',
    '--restrict-filenames',
  ];

  const ff = ffmpegBin();
  if (ff) args.push('--ffmpeg-location', ff);

  args.push(youtubeUrl);
  return args;
}

// Parse yt-dlp output like: "[download]  45.2% of ~120.00MiB at 5.00MiB/s ETA 00:12"
function parseProgress(line: string): { percent: number; size?: string; speed?: string; eta?: string } | null {
  const match = line.match(/\[download\]\s+([\d.]+)%\s+of\s+~?([\d.]+\S+)\s+at\s+([\d.]+\S+)\s+ETA\s+(\S+)/);
  if (match) {
    return {
      percent: parseFloat(match[1]),
      size: match[2],
      speed: match[3],
      eta: match[4],
    };
  }
  // Simpler match: just percentage
  const simple = line.match(/\[download\]\s+([\d.]+)%/);
  if (simple) {
    return { percent: parseFloat(simple[1]) };
  }
  return null;
}

// ── GET: SSE streaming download with progress ──

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get('videoId');
  const video_id = searchParams.get('video_id');

  if (!videoId || !video_id || !/^[a-zA-Z0-9_-]{11}$/.test(video_id)) {
    return NextResponse.json({ error: 'Invalid params' }, { status: 400 });
  }

  if (!fs.existsSync(DOWNLOADS_DIR)) {
    fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
  }

  const outputPath = path.join(DOWNLOADS_DIR, `${video_id}.mp4`);
  const youtubeUrl = `https://www.youtube.com/watch?v=${video_id}`;

  // If file already exists, return immediately
  if (fs.existsSync(outputPath)) {
    const fileSizeMB = (fs.statSync(outputPath).size / (1024 * 1024)).toFixed(1);
    const downloadUrl = `/downloads/${video_id}.mp4`;

    await supabase
      .from('videos')
      .update({ download_url: downloadUrl, status: 'downloaded' })
      .eq('id', videoId);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'complete', download_url: downloadUrl, file_size: `${fileSizeMB} MB` })}\n\n`));
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  }

  // Stream download progress via SSE
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const send = (data: Record<string, unknown>) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        } catch { /* stream closed */ }
      };

      const bin = ytdlp();
      const args = buildArgs(outputPath, youtubeUrl);

      send({ type: 'progress', percent: 0, status: 'Starting download...' });

      const proc = spawn(bin, args, { timeout: 300_000 });
      let lastError = '';
      let needsRetry = false;

      proc.stdout.on('data', (chunk: Buffer) => {
        const lines = chunk.toString().split('\n');
        for (const line of lines) {
          const progress = parseProgress(line);
          if (progress) {
            send({
              type: 'progress',
              percent: Math.min(progress.percent, 99),
              speed: progress.speed || null,
              eta: progress.eta || null,
              size: progress.size || null,
              status: progress.speed ? `${progress.speed}/s` : 'Downloading...',
            });
          } else if (line.includes('[Merger]') || line.includes('Merging')) {
            send({ type: 'progress', percent: 99, status: 'Merging video and audio...' });
          }
        }
      });

      proc.stderr.on('data', (chunk: Buffer) => {
        const text = chunk.toString();
        lastError += text;
        if (/Sign in|confirm you.re not a bot/i.test(text)) {
          needsRetry = true;
        }
      });

      proc.on('close', async (code) => {
        // If blocked by YouTube, retry with cookies
        if (code !== 0 && needsRetry) {
          send({ type: 'progress', percent: 0, status: 'Retrying with browser cookies...' });

          const browsers = ['firefox', 'chrome', 'edge'];
          const cookiesFile = process.env.YT_DLP_COOKIES_FILE?.trim();
          const cookiesBrowser = process.env.YT_DLP_COOKIES_FROM_BROWSER?.trim();

          let retryArgs: string[];
          if (cookiesFile && fs.existsSync(cookiesFile)) {
            retryArgs = [...buildArgs(outputPath, youtubeUrl), '--cookies', cookiesFile];
          } else if (cookiesBrowser) {
            retryArgs = [...buildArgs(outputPath, youtubeUrl), '--cookies-from-browser', cookiesBrowser];
          } else {
            // Try browsers in order
            retryArgs = [...buildArgs(outputPath, youtubeUrl), '--cookies-from-browser', 'firefox'];
          }

          const retry = spawn(bin, retryArgs, { timeout: 300_000 });

          retry.stdout.on('data', (chunk: Buffer) => {
            const lines = chunk.toString().split('\n');
            for (const line of lines) {
              const progress = parseProgress(line);
              if (progress) {
                send({
                  type: 'progress',
                  percent: Math.min(progress.percent, 99),
                  speed: progress.speed || null,
                  eta: progress.eta || null,
                  size: progress.size || null,
                  status: progress.speed ? `${progress.speed}/s` : 'Downloading...',
                });
              } else if (line.includes('[Merger]') || line.includes('Merging')) {
                send({ type: 'progress', percent: 99, status: 'Merging video and audio...' });
              }
            }
          });

          retry.stderr.on('data', (chunk: Buffer) => {
            lastError += chunk.toString();
          });

          retry.on('close', async (retryCode) => {
            await finalize(retryCode, send, controller, videoId, video_id, outputPath, lastError);
          });

          return;
        }

        await finalize(code, send, controller, videoId, video_id, outputPath, lastError);
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}

async function finalize(
  code: number | null,
  send: (data: Record<string, unknown>) => void,
  controller: ReadableStreamDefaultController,
  videoId: string,
  video_id: string,
  outputPath: string,
  lastError: string,
) {
  if (code === 0 && fs.existsSync(outputPath)) {
    const fileSizeMB = (fs.statSync(outputPath).size / (1024 * 1024)).toFixed(1);
    const downloadUrl = `/downloads/${video_id}.mp4`;

    await supabase
      .from('videos')
      .update({ download_url: downloadUrl, status: 'downloaded' })
      .eq('id', videoId);

    send({ type: 'complete', download_url: downloadUrl, file_size: `${fileSizeMB} MB`, percent: 100 });
  } else {
    const short = lastError.slice(-200).replace(/\n/g, ' ').trim();
    send({ type: 'error', error: short || 'Download failed' });
  }

  try { controller.close(); } catch { /* already closed */ }
}

// ── POST: Non-streaming fallback (for simple integrations) ──

export async function POST(req: NextRequest) {
  const { videoId, video_id } = await req.json();

  // Redirect to SSE endpoint info
  return NextResponse.json({
    message: 'Use GET /api/download?videoId=...&video_id=... for streaming progress',
    videoId,
    video_id,
  });
}
