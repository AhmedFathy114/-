import { useCallback, useEffect, useRef, useState } from 'react';
import { INVITATION_CONFIG } from '../config';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      width: number;
      height: number;
      videoId: string;
      playerVars: Record<string, string | number>;
      events: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function useYouTubeMusic() {
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const wantPlayRef = useRef(false);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const play = useCallback(() => {
    wantPlayRef.current = true;
    if (readyRef.current && playerRef.current) {
      try {
        playerRef.current.unMute();
        playerRef.current.setVolume(INVITATION_CONFIG.music.defaultVolume);
        playerRef.current.playVideo();
      } catch {
        // ignore autoplay restrictions
      }
    }
  }, []);

  const pause = useCallback(() => {
    wantPlayRef.current = false;
    if (readyRef.current && playerRef.current) {
      try {
        playerRef.current.pauseVideo();
      } catch {
        // ignore
      }
    }
  }, []);

  const toggle = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  useEffect(() => {
    const videoId = INVITATION_CONFIG.music.youtubeVideoId;

    const initPlayer = () => {
      if (playerRef.current || !window.YT?.Player) return;
      const host = document.getElementById('yt-player-host');
      if (!host) return;

      try {
        playerRef.current = new window.YT.Player('yt-player-host', {
          width: 2,
          height: 2,
          videoId,
          playerVars: {
            controls: 0,
            playsinline: 1,
            loop: 1,
            playlist: videoId,
            rel: 0,
          },
          events: {
            onReady: () => {
              readyRef.current = true;
              setIsReady(true);
              if (wantPlayRef.current) {
                try {
                  playerRef.current?.unMute();
                  playerRef.current?.setVolume(INVITATION_CONFIG.music.defaultVolume);
                  playerRef.current?.playVideo();
                } catch {
                  // ignore
                }
              }
            },
            onStateChange: (event) => {
              // 1 === YT.PlayerState.PLAYING
              setIsPlaying(event.data === 1);
            },
          },
        });
      } catch {
        // ignore YT init error
      }
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    return () => {
      try {
        playerRef.current?.destroy();
      } catch {
        // ignore
      }
      playerRef.current = null;
      readyRef.current = false;
    };
  }, []);

  return { isReady, isPlaying, play, pause, toggle };
}
