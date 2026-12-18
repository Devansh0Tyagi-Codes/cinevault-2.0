import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export interface VelocityTiltCardProps {
  children: React.ReactNode;
  maxTilt?: number;
  className?: string;
}

/**
 * Velocity tilt card wrapper: responds to pointer movement and velocity
 * with crisp perspective tilt and an optional subtle specular highlight sheen.
 */
export default function VelocityTiltCard({
  children,
  maxTilt = 6.5,
  className = '',
}: VelocityTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [sheenPos, setSheenPos] = useState({ x: 50, y: 50, active: false });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 280, damping: 24, mass: 0.5 });
  const rotateY = useSpring(rawRotateY, { stiffness: 280, damping: 24, mass: 0.5 });

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const tiltY = (px - 0.5) * 2 * maxTilt;
    const tiltX = (0.5 - py) * 2 * maxTilt;

    rawRotateX.set(Math.max(-maxTilt, Math.min(maxTilt, tiltX)));
    rawRotateY.set(Math.max(-maxTilt, Math.min(maxTilt, tiltY)));
    setSheenPos({
      x: Math.round(px * 100),
      y: Math.round(py * 100),
      active: true,
    });
  };

  const handlePointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setSheenPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      style={
        prefersReducedMotion
          ? undefined
          : {
              transformPerspective: 920,
              rotateX,
              rotateY,
            }
      }
      className={`relative ${className}`}
    >
      {children}
      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200 z-[4]"
          style={{
            opacity: sheenPos.active ? 0.35 : 0,
            background: `radial-gradient(circle 180px at ${sheenPos.x}% ${sheenPos.y}%, rgba(255,255,255,0.18), transparent 75%)`,
          }}
        />
      )}
    </motion.div>
  );
}
