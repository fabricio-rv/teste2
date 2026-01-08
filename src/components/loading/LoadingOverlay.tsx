import { useEffect, useState } from "react";
import LogoLarge from "@/assets/LogoLarge.png";

interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
}

export default function LoadingOverlay({ visible, text }: LoadingOverlayProps) {
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    if (!visible) {
      setRotation(0);
      return;
    }

    let animationFrameId: number;
    let lastTime = 0;
    const rotationSpeed = 0.3;

    const animate = (currentTime: number) => {
      if (!lastTime) lastTime = currentTime;
      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      setRotation((prev) => (prev + rotationSpeed * deltaTime) % 360);

      if (visible) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      aria-label="Carregando"
      role="status"
    >
      <div className="flex flex-col items-center gap-4">
        <div
          className="relative"
          style={{
            width: "60px",
            height: "60px",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: "transform 0.1s linear",
            }}
          >
            <img src={LogoLarge} alt="Logo" className="w-full h-full object-contain" />
          </div>
        </div>

        {text && <p className="text-white text-sm font-medium animate-pulse">{text}</p>}
      </div>
    </div>
  );
}
