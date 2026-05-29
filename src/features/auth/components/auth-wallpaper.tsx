import { cn } from "@/lib/utils";
import { useCallback, useEffect, useRef, useState } from "react";
import { useResolvedTheme } from "../hooks/use-resolved-theme";

const WALLPAPERS = {
  dark: "/login-wallpaper.mp4",
  light: "/garen-wallpaper.mp4",
} as const;

type WallpaperTheme = keyof typeof WALLPAPERS;

const FADE_MS = 750;
const FADE_EASING = "cubic-bezier(0.4, 0, 0.2, 1)";

function cancelLayerAnimations(video: HTMLVideoElement | null) {
  video?.getAnimations().forEach((animation) => animation.cancel());
}

function setLayerOpacity(video: HTMLVideoElement | null, opacity: number) {
  if (!video) return;
  video.style.opacity = String(opacity);
}

function setLayerZIndex(video: HTMLVideoElement | null, zIndex: number) {
  if (!video) return;
  video.style.zIndex = String(zIndex);
}

function fadeLayer(
  video: HTMLVideoElement | null,
  from: number,
  to: number,
) {
  if (!video) return Promise.resolve();

  cancelLayerAnimations(video);

  return video
    .animate([{ opacity: from }, { opacity: to }], {
      duration: FADE_MS,
      easing: FADE_EASING,
      fill: "forwards",
    })
    .finished.catch(() => undefined);
}

async function ensureVideoReady(video: HTMLVideoElement) {
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    return;
  }

  await new Promise<void>((resolve) => {
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      resolve();
      return;
    }

    video.addEventListener("loadeddata", () => resolve(), { once: true });
  });
}

export default function AuthWallpaper() {
  const resolvedTheme = useResolvedTheme();
  const [activeTheme, setActiveTheme] = useState<WallpaperTheme>(resolvedTheme);
  const darkRef = useRef<HTMLVideoElement>(null);
  const lightRef = useRef<HTMLVideoElement>(null);
  const transitionIdRef = useRef(0);

  const getRef = (theme: WallpaperTheme) =>
    theme === "dark" ? darkRef : lightRef;

  const pause = useCallback((theme: WallpaperTheme) => {
    getRef(theme).current?.pause();
  }, []);

  const play = useCallback(async (theme: WallpaperTheme) => {
    const video = getRef(theme).current;
    if (!video) return;

    await ensureVideoReady(video);

    try {
      await video.play();
    } catch {
      // autoplay bloqueado ou recurso ainda carregando
    }
  }, []);

  const syncLayers = useCallback(
    (visible: WallpaperTheme) => {
      (["dark", "light"] as const).forEach((theme) => {
        const video = getRef(theme).current;
        if (!video) return;

        cancelLayerAnimations(video);

        if (theme === visible) {
          setLayerOpacity(video, 1);
          setLayerZIndex(video, 10);
          void play(theme);
        } else {
          setLayerOpacity(video, 0);
          setLayerZIndex(video, 0);
          pause(theme);
        }
      });
    },
    [pause, play],
  );

  useEffect(() => {
    if (resolvedTheme === activeTheme) {
      syncLayers(activeTheme);
      return;
    }

    const outgoing = activeTheme;
    const incoming = resolvedTheme;
    const outgoingVideo = getRef(outgoing).current;
    const incomingVideo = getRef(incoming).current;

    if (!outgoingVideo || !incomingVideo) return;

    const transitionId = ++transitionIdRef.current;

    const runTransition = async () => {
      setLayerOpacity(outgoingVideo, 1);
      setLayerOpacity(incomingVideo, 0);
      setLayerZIndex(outgoingVideo, 5);
      setLayerZIndex(incomingVideo, 10);

      await play(incoming);

      if (transitionId !== transitionIdRef.current) return;

      await Promise.all([
        fadeLayer(outgoingVideo, 1, 0),
        fadeLayer(incomingVideo, 0, 1),
      ]);

      if (transitionId !== transitionIdRef.current) return;

      pause(outgoing);
      cancelLayerAnimations(outgoingVideo);
      cancelLayerAnimations(incomingVideo);
      setLayerOpacity(outgoingVideo, 0);
      setLayerOpacity(incomingVideo, 1);
      setLayerZIndex(outgoingVideo, 0);
      setLayerZIndex(incomingVideo, 10);

      setActiveTheme(incoming);
    };

    void runTransition();

    return () => {
      transitionIdRef.current += 1;
    };
  }, [resolvedTheme, activeTheme, pause, play, syncLayers]);

  const layerClass = (theme: WallpaperTheme) =>
    cn("auth-wallpaper-layer", activeTheme === theme ? "z-10" : "z-0");

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        ref={darkRef}
        src={WALLPAPERS.dark}
        muted
        playsInline
        loop
        preload={activeTheme === "dark" ? "auto" : "metadata"}
        className={layerClass("dark")}
        aria-hidden={activeTheme !== "dark"}
      />
      <video
        ref={lightRef}
        src={WALLPAPERS.light}
        muted
        playsInline
        loop
        preload={activeTheme === "light" ? "auto" : "metadata"}
        className={layerClass("light")}
        aria-hidden={activeTheme !== "light"}
      />
    </div>
  );
}
