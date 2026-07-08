'use strict';
'use client';

import { useState, useRef, useEffect } from 'react';
import { Trash2, RotateCw, Plus, LayoutGrid, Check, Image as ImageIcon } from 'lucide-react';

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

interface PageEditorProps {
  pageSideData: PageSide;
  onChange: (updatedData: PageSide) => void;
  mediaLibrary: { url: string; filename: string }[];
}

export default function PageEditor({ pageSideData, onChange, mediaLibrary }: PageEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedImgId, setSelectedImgId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    type: 'move' | 'resize' | 'rotate' | null;
    startX: number;
    startY: number;
    startLeft: number;
    startTop: number;
    startWidth: number;
    startHeight: number;
    startRotation: number;
  }>({
    type: null,
    startX: 0,
    startY: 0,
    startLeft: 0,
    startTop: 0,
    startWidth: 0,
    startHeight: 0,
    startRotation: 0,
  });

  const [snapLines, setSnapLines] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });

  // Handle outside click to deselect
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (containerRef.current && !containerRef.current.contains(target) && !target.closest('.editor-controls')) {
        setSelectedImgId(null);
      }
    };
    window.addEventListener('mousedown', handleOutsideClick);
    return () => window.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const updateImages = (updatedImages: ImageLayout[]) => {
    onChange({
      ...pageSideData,
      images: updatedImages,
    });
  };

  const addImageToPage = (url: string) => {
    const newImage: ImageLayout = {
      id: `img-${Date.now()}`,
      url,
      x: 10,
      y: 10,
      width: 40,
      height: 30,
      rotation: 0,
      caption: 'New Image Caption',
    };
    updateImages([...pageSideData.images, newImage]);
    setSelectedImgId(newImage.id);
  };

  const removeSelectedImage = () => {
    if (!selectedImgId) return;
    updateImages(pageSideData.images.filter((img) => img.id !== selectedImgId));
    setSelectedImgId(null);
  };

  const updateSelectedImageMeta = (field: keyof ImageLayout, value: any) => {
    if (!selectedImgId) return;
    updateImages(
      pageSideData.images.map((img) => (img.id === selectedImgId ? { ...img, [field]: value } : img))
    );
  };

  // --- DRAG / RESIZE / ROTATE MATH HANDLERS ---

  const handleStartDrag = (
    e: React.MouseEvent,
    img: ImageLayout,
    type: 'move' | 'resize' | 'rotate'
  ) => {
    e.stopPropagation();
    e.preventDefault();

    setSelectedImgId(img.id);

    setDragState({
      type,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: img.x,
      startTop: img.y,
      startWidth: img.width,
      startHeight: img.height,
      startRotation: img.rotation || 0,
    });
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragState.type || !selectedImgId || !containerRef.current) return;

    const container = containerRef.current.getBoundingClientRect();
    const selectedImg = pageSideData.images.find((img) => img.id === selectedImgId);
    if (!selectedImg) return;

    const deltaX = e.clientX - dragState.startX;
    const deltaY = e.clientY - dragState.startY;

    // Convert pixels to container percentage values
    const pctDeltaX = (deltaX / container.width) * 100;
    const pctDeltaY = (deltaY / container.height) * 100;

    let updatedImages = [...pageSideData.images];

    if (dragState.type === 'move') {
      let newX = dragState.startLeft + pctDeltaX;
      let newY = dragState.startTop + pctDeltaY;

      // Boundaries clamp
      newX = Math.max(0, Math.min(100 - selectedImg.width, newX));
      newY = Math.max(0, Math.min(100 - selectedImg.height, newY));

      // Snap Alignment: snap to center horizontal and vertical (50% of parent width)
      const imageCenterX = newX + selectedImg.width / 2;
      const imageCenterY = newY + selectedImg.height / 2;
      let snapX = false;
      let snapY = false;

      if (Math.abs(imageCenterX - 50) < 3) {
        newX = 50 - selectedImg.width / 2;
        snapX = true;
      }
      if (Math.abs(imageCenterY - 50) < 3) {
        newY = 50 - selectedImg.height / 2;
        snapY = true;
      }

      setSnapLines({ x: snapX, y: snapY });

      updatedImages = updatedImages.map((img) =>
        img.id === selectedImgId ? { ...img, x: Number(newX.toFixed(2)), y: Number(newY.toFixed(2)) } : img
      );
    } else if (dragState.type === 'resize') {
      let newWidth = dragState.startWidth + pctDeltaX;
      let newHeight = dragState.startHeight + pctDeltaY;

      newWidth = Math.max(10, Math.min(100 - selectedImg.x, newWidth));
      newHeight = Math.max(10, Math.min(100 - selectedImg.y, newHeight));

      updatedImages = updatedImages.map((img) =>
        img.id === selectedImgId
          ? { ...img, width: Number(newWidth.toFixed(2)), height: Number(newHeight.toFixed(2)) }
          : img
      );
    } else if (dragState.type === 'rotate') {
      // Rotate logic using trigonometric calculations from center
      const imgCenter = {
        x: container.left + (selectedImg.x + selectedImg.width / 2) * (container.width / 100),
        y: container.top + (selectedImg.y + selectedImg.height / 2) * (container.height / 100),
      };

      const startAngle = Math.atan2(dragState.startY - imgCenter.y, dragState.startX - imgCenter.x);
      const currentAngle = Math.atan2(e.clientY - imgCenter.y, e.clientX - imgCenter.x);
      let angleDiff = ((currentAngle - startAngle) * 180) / Math.PI;

      let newRotation = (dragState.startRotation + angleDiff) % 360;
      if (newRotation < 0) newRotation += 360;

      // Snap to 45 degree intervals
      if (Math.abs(newRotation % 45) < 5 || Math.abs((newRotation % 45) - 45) < 5) {
        newRotation = Math.round(newRotation / 45) * 45;
      }

      updatedImages = updatedImages.map((img) =>
        img.id === selectedImgId ? { ...img, rotation: Math.round(newRotation) } : img
      );
    }

    updateImages(updatedImages);
  };

  const handleMouseUp = () => {
    setDragState((prev) => ({ ...prev, type: null }));
    setSnapLines({ x: false, y: false });
  };

  useEffect(() => {
    if (dragState.type) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragState, selectedImgId, pageSideData]);

  const selectedImg = pageSideData.images.find((img) => img.id === selectedImgId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-marble-white">
      {/* 1. Visual Drag Canvas */}
      <div className="lg:col-span-7 flex flex-col items-center">
        <h4 className="text-xs text-gold tracking-widest uppercase mb-3 font-semibold">Visual Layout Canvas</h4>
        
        <div 
          ref={containerRef}
          className="relative w-[320px] h-[450px] bg-gradient-to-b from-[#131313] to-[#0a0a0a] border border-[#333] shadow-premium rounded overflow-hidden select-none"
        >
          {/* Snap alignment guides */}
          {snapLines.x && (
            <div className="absolute inset-y-0 left-1/2 w-[1px] bg-gold/70 border-dashed z-50 pointer-events-none" />
          )}
          {snapLines.y && (
            <div className="absolute inset-x-0 top-1/2 h-[1px] bg-gold/70 border-dashed z-50 pointer-events-none" />
          )}

          {/* Slabs/Images layout */}
          {pageSideData.images.map((img) => {
            const isSelected = img.id === selectedImgId;
            return (
              <div
                key={img.id}
                onMouseDown={(e) => handleStartDrag(e, img, 'move')}
                className={`absolute group cursor-move select-none transition-shadow ${
                  isSelected ? 'border-2 border-gold z-40 shadow-2xl' : 'border border-white/5 hover:border-gold/30 z-20 shadow-md'
                }`}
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
                  alt="Catalog slab"
                  className="w-full h-full object-cover pointer-events-none"
                />

                {/* Resize handles */}
                {isSelected && (
                  <>
                    {/* Resize handle bottom-right */}
                    <div
                      onMouseDown={(e) => handleStartDrag(e, img, 'resize')}
                      className="absolute bottom-[-5px] right-[-5px] w-3 h-3 bg-gold border border-jet-black cursor-se-resize z-50 rounded-full"
                    />
                    {/* Rotate handle top */}
                    <div
                      onMouseDown={(e) => handleStartDrag(e, img, 'rotate')}
                      className="absolute top-[-25px] left-1/2 -translate-x-1/2 w-5 h-5 bg-gold border border-jet-black cursor-alias flex items-center justify-center rounded-full shadow z-50 text-[10px] text-jet-black"
                      title="Rotate"
                    >
                      <RotateCw className="w-3 h-3" />
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {pageSideData.images.length === 0 && (
            <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-6 text-[#555]">
              <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-xs uppercase tracking-wider">Empty Page Layout</p>
              <p className="text-[10px] mt-1">Select an image from the library on the right to add.</p>
            </div>
          )}
        </div>
      </div>

      {/* 2. Controls and Image Library */}
      <div className="lg:col-span-5 flex flex-col gap-6 editor-controls">
        {/* Selected Image Info */}
        {selectedImg && (
          <div className="p-4 bg-dark-grey/50 border border-white/5 rounded-lg flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <h5 className="text-xs text-gold tracking-wider uppercase font-semibold">Image Properties</h5>
              <button 
                onClick={removeSelectedImage}
                className="text-red-500 hover:text-red-400 p-1.5 hover:bg-white/5 rounded transition-all cursor-pointer"
                title="Remove Image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div>
              <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Caption</label>
              <input
                type="text"
                value={selectedImg.caption}
                onChange={(e) => updateSelectedImageMeta('caption', e.target.value)}
                className="w-full bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-[#aaa]">
              <div className="bg-[#121212] p-1.5 rounded">X: {selectedImg.x}%</div>
              <div className="bg-[#121212] p-1.5 rounded">Y: {selectedImg.y}%</div>
              <div className="bg-[#121212] p-1.5 rounded">Rotation: {selectedImg.rotation}°</div>
            </div>
          </div>
        )}

        {/* Media Selector */}
        <div className="p-4 bg-dark-grey/50 border border-white/5 rounded-lg flex flex-col">
          <h5 className="text-xs text-gold tracking-wider uppercase font-semibold mb-3">Add Images from Library</h5>
          
          <div className="grid grid-cols-3 gap-2 max-h-[160px] overflow-y-auto pr-1">
            {mediaLibrary.map((item, idx) => (
              <button
                key={idx}
                onClick={() => addImageToPage(item.url)}
                className="relative h-[65px] w-full rounded border border-[#333] overflow-hidden hover:border-gold group transition-all cursor-pointer"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.filename}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Plus className="w-4 h-4 text-marble-white" />
                </div>
              </button>
            ))}
            {mediaLibrary.length === 0 && (
              <div className="col-span-3 text-center text-[10px] text-[#555] py-6">
                No images in Media Library
              </div>
            )}
          </div>
        </div>

        {/* Page Metadata */}
        <div className="p-4 bg-dark-grey/50 border border-white/5 rounded-lg flex flex-col gap-3">
          <h5 className="text-xs text-gold tracking-wider uppercase font-semibold">Page Details</h5>
          
          <div>
            <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Material Name</label>
            <input
              type="text"
              value={pageSideData.materialName}
              onChange={(e) => onChange({ ...pageSideData, materialName: e.target.value })}
              className="w-full bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold"
              placeholder="e.g. Carrara White Marble"
            />
          </div>

          <div>
            <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Description</label>
            <textarea
              value={pageSideData.description}
              onChange={(e) => onChange({ ...pageSideData, description: e.target.value })}
              className="w-full h-16 bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold resize-none"
              placeholder="Exquisite slab description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Price Info</label>
              <input
                type="text"
                value={pageSideData.price}
                onChange={(e) => onChange({ ...pageSideData, price: e.target.value })}
                className="w-full bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                placeholder="e.g. $120 / sq. ft."
              />
            </div>
            <div>
              <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Inventory / Stock</label>
              <input
                type="text"
                value={pageSideData.stock}
                onChange={(e) => onChange({ ...pageSideData, stock: e.target.value })}
                className="w-full bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold"
                placeholder="e.g. In Stock"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] text-[#777] tracking-wider uppercase block mb-1">Tags (Comma Separated)</label>
            <input
              type="text"
              value={pageSideData.tags?.join(', ') || ''}
              onChange={(e) => onChange({ 
                ...pageSideData, 
                tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) 
              })}
              className="w-full bg-[#121212] border border-[#333] px-3 py-1.5 text-xs rounded text-marble-white outline-none focus:border-gold"
              placeholder="e.g. italian, white, luxury"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
