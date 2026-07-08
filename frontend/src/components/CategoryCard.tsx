'use strict';
'use client';

import { useState, useRef } from 'react';

interface CategoryCardProps {
  title: string;
  image: string;
  onClick?: () => void;
}

export default function CategoryCard({ title, image, onClick }: CategoryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ rotateX: 0, rotateY: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;

    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;

    // Normalize coordinates to rotate max 15 degrees
    const rotateY = (x / (box.width / 2)) * 12;
    const rotateX = -(y / (box.height / 2)) * 12;

    setCoords({ rotateX, rotateY });
  };

  const handleMouseLeave = () => {
    setCoords({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className="relative h-[300px] w-full rounded-xl overflow-hidden cursor-pointer group shadow-premium border border-white/5 transition-all duration-300 transform preserve-3d"
      style={{
        transform: `perspective(1000px) rotateX(${coords.rotateX}deg) rotateY(${coords.rotateY}deg)`,
      }}
    >
      {/* Background Image with Scale Zoom */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out z-0 filter brightness-[0.7]"
      />

      {/* Gold Hover Glow Border */}
      <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/30 rounded-xl transition-all duration-500 z-10 pointer-events-none" />

      {/* Glassmorphic Bottom Text Bar */}
      <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/85 via-black/50 to-transparent backdrop-blur-xs flex flex-col justify-end z-20 transition-all duration-300">
        <span className="text-[10px] text-gold tracking-widest uppercase font-semibold mb-1 opacity-80 group-hover:opacity-100 transition-opacity">
          Premium Collection
        </span>
        <h4 className="font-serif text-lg tracking-wider text-marble-white uppercase group-hover:text-gold transition-colors duration-300">
          {title}
        </h4>
        <div className="w-0 group-hover:w-12 h-[1px] bg-gold mt-2 transition-all duration-500" />
      </div>

      {/* Luxury Reflection Overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-30" />
    </div>
  );
}
