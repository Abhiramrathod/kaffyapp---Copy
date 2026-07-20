import { useEffect, useRef } from 'react';

interface Props {
  onSkip: () => void;
}

export default function IntroVideo({ onSkip }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const handleEnded = () => onSkip();
      video.addEventListener('ended', handleEnded);
      const timeout = setTimeout(onSkip, 10000);
      return () => {
        video.removeEventListener('ended', handleEnded);
        clearTimeout(timeout);
      };
    }
  }, [onSkip]);

  return (
    <div className="intro-video">
      <div className="video-logo">
        <img src="/images/generated-image (1).png" alt="Logo" />
      </div>
      <video ref={videoRef} autoPlay muted preload="auto">
        <source src="/images/video.mp4" type="video/mp4" />
      </video>
      <div className="skip-video" onClick={onSkip}>Skip Intro</div>
    </div>
  );
}
