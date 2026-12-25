import { useEffect, useRef, useState } from 'react';

// Using reliable direct MP4 links since Google Drive / Cloudinary collection links 
// cannot be played directly in a <video> tag due to CORS and HTML page redirects.
const VIDEOS = [
  'https://cdn.pixabay.com/video/2020/05/25/40131-424916361_large.mp4',
  'https://cdn.pixabay.com/video/2019/04/17/22822-331005834_large.mp4'
];

export function VideoLayer() {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleEnded = () => {
    setCurrentVideoIndex((prev) => (prev + 1) % VIDEOS.length);
  };

  useEffect(() => {
    if (videoRef.current) {
      // Suppress the play error if it happens (e.g., auto-play prevented by browser)
      videoRef.current.play().catch(() => {});
    }
  }, [currentVideoIndex]);

  return (
    <>
      <video
        ref={videoRef}
        src={VIDEOS[currentVideoIndex]}
        onEnded={handleEnded}
        autoPlay
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-35 z-10"
      />
      <div 
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 30%, rgba(0,10,0,0.85) 100%)'
        }}
      />
    </>
  );
}
