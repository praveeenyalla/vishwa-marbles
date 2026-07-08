'use strict';
'use client';

import { useState, useRef, useEffect, forwardRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import { Maximize2, Minimize2, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';

interface ImageLayout {
  id: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  caption: string;
}

interface PageSide {
  images: ImageLayout[];
  materialName: string;
  description: string;
  price?: string;
  stock?: string;
  tags?: string[];
}

interface PageData {
  _id: string;
  bookId: string;
  order: number;
  front: PageSide;
  back: PageSide;
}

interface BookData {
  _id: string;
  title: string;
  description: string;
  coverImage?: string;
}

interface BookCatalogProps {
  book: BookData;
  pages: PageData[];
  onClose?: () => void;
}

// Custom page wrapper for react-pageflip compatibility
const Page = forwardRef<HTMLDivElement, { number: number; children: React.ReactNode; isCover?: boolean }>(
  ({ children, number, isCover = false }, ref) => {
    return (
      <div 
        className={`page-sheet h-full w-full select-none overflow-hidden relative ${
          isCover 
            ? 'bg-gradient-to-br from-dark-grey to-jet-black border-2 border-gold shadow-2xl rounded-r-md' 
            : 'bg-gradient-to-b from-[#161616] to-[#0f0f0f] border-r border-[#222]'
        }`} 
        ref={ref} 
        data-density={isCover ? 'hard' : 'soft'}
      >
        {/* Luxury Background Details */}
        {!isCover && (
          <div className="absolute inset-0 bg-opacity-20 pointer-events-none z-0" 
               style={{
                 backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(201, 165, 77, 0.03) 0%, transparent 60%)'
               }} 
          />
        )}
        
        {/* Page Inner Content */}
        <div className="h-full w-full flex flex-col justify-between p-6 relative z-10">
          {children}
        </div>
        
        {/* Page Shadows and Thickness Reflection */}
        <div className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-black/30 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />
        
        {!isCover && (
          <div className="absolute bottom-4 right-6 text-xs text-[#555] tracking-widest uppercase">
            Page {number}
          </div>
        )}
      </div>
    );
  }
);
Page.displayName = 'Page';

export default function BookCatalog({ book, pages, onClose }: BookCatalogProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const bookRef = useRef<any>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && bookRef.current) {
        bookRef.current.pageFlip().flipNext();
      }
      if (e.key === 'ArrowLeft' && bookRef.current) {
        bookRef.current.pageFlip().flipPrev();
      }
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  const onPage = (e: any) => {
    setCurrentPage(e.data);
    if (e.data > 0) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  const handleNext = () => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipNext();
    }
  };

  const handlePrev = () => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flipPrev();
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const startBook = () => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flip(1);
      setIsOpen(true);
    }
  };

  // Build the array of visual pages for the FlipBook
  const renderBookPages = () => {
    const pageSheets: React.ReactNode[] = [];
    let pageNumber = 1;

    // 1. FRONT COVER
    pageSheets.push(
      <Page key="cover-front" number={0} isCover={true}>
        <div className="h-full w-full flex flex-col justify-between items-center text-center p-8 relative">
          <div className="border border-gold/20 w-full h-full absolute inset-0 m-4 pointer-events-none" />
          <div className="text-xs text-gold tracking-[0.3em] uppercase mt-12 font-semibold">
            Luxury Catalog
          </div>
          <div className="my-auto flex flex-col items-center">
            <h2 className="font-serif text-3xl md:text-4xl text-marble-white font-light tracking-[0.1em] uppercase mb-3">
              {book.title}
            </h2>
            <div className="w-16 h-[1px] bg-gold my-4" />
            <p className="text-xs text-[#999] tracking-wider max-w-[280px]">
              {book.description || 'Vishwa Marbles Architectural Solutions'}
            </p>
          </div>
          <button 
            onClick={startBook}
            className="mb-8 px-6 py-2 border border-gold text-gold text-xs tracking-widest uppercase hover:bg-gold hover:text-jet-black transition-all duration-300 pointer-events-auto"
          >
            Open Catalog
          </button>
        </div>
      </Page>
    );

    // 2. BLANK INSIDE COVER (LEFT SIDE ON FIRST SPREAD)
    pageSheets.push(
      <Page key="inside-blank" number={0}>
        <div className="h-full w-full flex flex-col justify-center items-center text-center p-6">
          <BookOpen className="w-8 h-8 text-gold/30 mb-4" />
          <h3 className="text-sm font-serif tracking-widest text-[#777] uppercase">VISHWA MARBLES</h3>
          <p className="text-[10px] text-[#555] tracking-widest uppercase mt-2">Established Quality</p>
        </div>
      </Page>
    );

    // 3. CATALOG CONTENT PAGES (FRONT & BACK SIDES)
    pages.forEach((page) => {
      // Front side of page
      pageSheets.push(
        <Page key={`page-${page._id}-front`} number={pageNumber++}>
          <div className="h-full w-full flex flex-col justify-between relative">
            {/* Visual Canvas layout for Front side */}
            <div className="relative w-full h-[55%] border border-[#222]/30 bg-[#0c0c0c] rounded overflow-hidden shadow-inner">
              {page.front.images.map((img) => (
                <div
                  key={img.id}
                  className="absolute group transition-transform duration-300"
                  style={{
                    left: `${img.x}%`,
                    top: `${img.y}%`,
                    width: `${img.width}%`,
                    height: `${img.height}%`,
                    transform: `rotate(${img.rotation || 0}deg)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption || page.front.materialName}
                    className="w-full h-full object-cover shadow-lg border border-white/5 rounded"
                  />
                  {img.caption && (
                    <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-sm p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-[10px] text-marble-white">
                      {img.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Metadata layout */}
            <div className="mt-4 flex-grow flex flex-col justify-end">
              <span className="text-[10px] text-gold tracking-widest uppercase font-semibold">
                {page.front.tags?.[0] || 'Material Showcase'}
              </span>
              <h3 className="text-xl font-serif font-light text-marble-white tracking-wide mt-1 uppercase">
                {page.front.materialName}
              </h3>
              <p className="text-xs text-[#888] line-clamp-3 leading-relaxed mt-2">
                {page.front.description}
              </p>
              
              <div className="border-t border-[#222]/50 mt-3 pt-3 flex justify-between items-center">
                <div>
                  {page.front.price && (
                    <div className="text-[10px] text-[#555] tracking-wider uppercase">Estimate</div>
                  )}
                  <div className="text-xs font-semibold text-gold mt-0.5">{page.front.price || 'Price on Request'}</div>
                </div>
                <div>
                  {page.front.stock && (
                    <div className="text-[10px] text-[#555] tracking-wider uppercase text-right">Inventory</div>
                  )}
                  <div className="text-[10px] text-[#aaa] font-medium tracking-wide uppercase text-right mt-0.5">{page.front.stock}</div>
                </div>
              </div>
            </div>
          </div>
        </Page>
      );

      // Back side of page
      pageSheets.push(
        <Page key={`page-${page._id}-back`} number={pageNumber++}>
          <div className="h-full w-full flex flex-col justify-between relative">
            {/* Visual Canvas layout for Back side */}
            <div className="relative w-full h-[55%] border border-[#222]/30 bg-[#0c0c0c] rounded overflow-hidden shadow-inner">
              {page.back.images.map((img) => (
                <div
                  key={img.id}
                  className="absolute group transition-transform duration-300"
                  style={{
                    left: `${img.x}%`,
                    top: `${img.y}%`,
                    width: `${img.width}%`,
                    height: `${img.height}%`,
                    transform: `rotate(${img.rotation || 0}deg)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption || page.back.materialName}
                    className="w-full h-full object-cover shadow-lg border border-white/5 rounded"
                  />
                  {img.caption && (
                    <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-sm p-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-[10px] text-marble-white">
                      {img.caption}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Metadata layout */}
            <div className="mt-4 flex-grow flex flex-col justify-end">
              <span className="text-[10px] text-gold tracking-widest uppercase font-semibold">
                {page.back.tags?.[0] || 'Material Showcase'}
              </span>
              <h3 className="text-xl font-serif font-light text-marble-white tracking-wide mt-1 uppercase">
                {page.back.materialName}
              </h3>
              <p className="text-xs text-[#888] line-clamp-3 leading-relaxed mt-2">
                {page.back.description}
              </p>
              
              <div className="border-t border-[#222]/50 mt-3 pt-3 flex justify-between items-center">
                <div>
                  {page.back.price && (
                    <div className="text-[10px] text-[#555] tracking-wider uppercase">Estimate</div>
                  )}
                  <div className="text-xs font-semibold text-gold mt-0.5">{page.back.price || 'Price on Request'}</div>
                </div>
                <div>
                  {page.back.stock && (
                    <div className="text-[10px] text-[#555] tracking-wider uppercase text-right">Inventory</div>
                  )}
                  <div className="text-[10px] text-[#aaa] font-medium tracking-wide uppercase text-right mt-0.5">{page.back.stock}</div>
                </div>
              </div>
            </div>
          </div>
        </Page>
      );
    });

    // 4. BACK COVER
    pageSheets.push(
      <Page key="cover-back" number={pageNumber} isCover={true}>
        <div className="h-full w-full flex flex-col justify-between items-center text-center p-8 relative">
          <div className="border border-gold/20 w-full h-full absolute inset-0 m-4 pointer-events-none" />
          <div className="text-xs text-gold tracking-[0.3em] uppercase mt-12 font-semibold">
            Vishwa Marbles
          </div>
          <div className="my-auto flex flex-col items-center">
            <h2 className="font-serif text-2xl text-marble-white font-light tracking-[0.15em] uppercase mb-3">
              Thank You
            </h2>
            <div className="w-12 h-[1px] bg-gold my-4" />
            <p className="text-[10px] text-[#777] tracking-widest max-w-[200px] leading-relaxed uppercase">
              Visit our showroom to inspect complete slab ranges in person.
            </p>
          </div>
          <div className="mb-12 text-[9px] text-[#555] tracking-widest uppercase">
            © {new Date().getFullYear()} Vishwa Marbles
          </div>
        </div>
      </Page>
    );

    return pageSheets;
  };

  return (
    <div className={`flex flex-col items-center w-full z-40 transition-all duration-500 ${
      isFullscreen 
        ? 'fixed inset-0 bg-[#060606] p-8 justify-center overflow-auto' 
        : 'relative min-h-[500px] justify-center'
    }`}>
      {/* Catalog Header bar */}
      <div className="flex justify-between items-center w-full max-w-4xl mb-6 px-4">
        <div>
          <span className="text-[10px] text-gold tracking-widest uppercase font-semibold">Virtual Catalog</span>
          <h2 className="text-lg font-serif tracking-wider font-light text-marble-white mt-0.5">{book.title}</h2>
        </div>
        
        <div className="flex gap-3">
          <button 
            onClick={toggleFullscreen}
            className="p-2 border border-white/10 hover:border-gold/50 rounded-full hover:text-gold transition-all cursor-pointer glass"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          {onClose && (
            <button 
              onClick={onClose}
              className="px-4 py-1.5 text-xs border border-white/10 hover:border-gold/50 rounded-full hover:text-gold transition-all cursor-pointer glass font-medium tracking-wider uppercase"
            >
              Exit Showroom
            </button>
          )}
        </div>
      </div>

      {/* FlipBook Outer Frame */}
      <div className={`relative flex items-center justify-center p-4 w-full ${isFullscreen ? 'h-[80vh]' : 'h-[600px]'} max-w-5xl`}>
        {/* Navigation - Prev Button */}
        {isOpen && (
          <button 
            onClick={handlePrev}
            disabled={currentPage === 0}
            className="absolute left-0 md:left-4 p-3 border border-white/5 bg-black/40 hover:border-gold/50 text-marble-white rounded-full hover:text-gold transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none z-50 glass"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {/* 3D FlipBook Rendering */}
        <div className="w-full h-full max-w-4xl flex items-center justify-center page-flip-container shadow-premium">
          <HTMLFlipBook
            width={400}
            height={550}
            size="stretch"
            minWidth={300}
            maxWidth={500}
            minHeight={400}
            maxHeight={700}
            maxShadowOpacity={0.6}
            showCover={true}
            mobileScrollSupport={true}
            onFlip={onPage}
            className="mx-auto"
            ref={bookRef}
          >
            {renderBookPages()}
          </HTMLFlipBook>
        </div>

        {/* Navigation - Next Button */}
        {isOpen && (
          <button 
            onClick={handleNext}
            disabled={currentPage === pages.length * 2 + 1}
            className="absolute right-0 md:right-4 p-3 border border-white/5 bg-black/40 hover:border-gold/50 text-marble-white rounded-full hover:text-gold transition-all cursor-pointer disabled:opacity-0 disabled:pointer-events-none z-50 glass"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Catalog Bottom helper */}
      {isOpen && (
        <div className="mt-4 flex flex-col items-center">
          <div className="text-xs text-[#666] tracking-widest uppercase">
            Use arrows, swipe, or click page corners to turn
          </div>
          <div className="text-xs text-gold tracking-widest uppercase font-semibold mt-2">
            Spread {Math.floor(currentPage / 2) + 1} / {pages.length + 1}
          </div>
        </div>
      )}
    </div>
  );
}
