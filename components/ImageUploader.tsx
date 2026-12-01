
import React, { useCallback, useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { ImageFile } from '../types';

interface ImageUploaderProps {
  image: ImageFile | null;
  onImageSelected: (image: ImageFile | null) => void;
  disabled: boolean;
}

const MAX_DIMENSION_PX = 2048;
const COMPRESS_SIZE_THRESHOLD_BYTES = 1.5 * 1024 * 1024; // 1.5 MB
const JPEG_QUALITY = 0.92;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Не вдалося прочитати файл зображення.'));
    reader.readAsDataURL(file);
  });
}

function optimizeImageDataUrl(file: File, rawDataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: width, naturalHeight: height } = img;
      const longestSide = Math.max(width, height);
      const needsResize = longestSide > MAX_DIMENSION_PX;
      const needsSizeCompress = file.size > COMPRESS_SIZE_THRESHOLD_BYTES;

      if (!needsResize && !needsSizeCompress) {
        resolve(rawDataUrl);
        return;
      }

      const scale = needsResize ? MAX_DIMENSION_PX / longestSide : 1;
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      // White background prevents transparent PNG areas from turning black in JPEG
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      const compressed = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
      // Only use compressed output if it is actually smaller than raw data URL
      resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ image, onImageSelected, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) return;

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      const optimizedBase64 = await optimizeImageDataUrl(file, rawDataUrl);
      onImageSelected({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: optimizedBase64,
      });
    } catch {
      // Fallback ignored if unreadable
    }
  }, [onImageSelected]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;

    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [disabled, processFile]);

  const handleClear = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    onImageSelected(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [onImageSelected]);

  const triggerUpload = () => {
    fileInputRef.current?.click();
  };

  if (image) {
    return (
      <div className="relative w-full h-96 bg-white overflow-hidden shadow-sm group"
           style={{ borderRadius: '15px', border: '1px solid #E2E8F0' }}>
        <div className="absolute inset-0 flex items-center justify-center p-4">
            <img 
            src={image.previewUrl} 
            alt="Preview" 
            className="w-full h-full object-contain"
            />
        </div>
        
        {!disabled && (
          <div className="absolute top-2 right-2">
             <button 
                onClick={handleClear}
                className="p-2 bg-white text-slate-500 hover:text-red-500 rounded-full shadow-md border border-slate-100 transition-colors"
            >
                <X className="w-6 h-6" />
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div 
      onClick={!disabled ? triggerUpload : undefined}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative w-full h-80 flex flex-col items-center justify-center text-center p-8 transition-all duration-300
        ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
        ${isDragging ? 'bg-slate-50 scale-[1.01]' : 'bg-white hover:bg-slate-50'}
      `}
      style={{
        border: '3px dashed #00CED1',
        borderRadius: '15px',
        backgroundColor: isDragging ? '#F8FAFC' : '#FFFFFF'
      }}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
        disabled={disabled}
      />
      
      <div className="mb-6 p-4 rounded-full bg-slate-50">
        <Upload className="w-10 h-10" style={{ color: '#00CED1' }} />
      </div>
      
      <p className="text-lg font-bold text-slate-600 mb-2">
        {isDragging ? 'Відпускайте файл...' : 'Натисніть або перетягніть фото'}
      </p>
      <p className="text-sm text-slate-400 font-medium">
        JPG, PNG до 10MB
      </p>
      <p className="text-sm text-[#4B0082]/70 font-medium mt-1">
        Методики «Будинок, дерево, людина» (HTP) та «Неіснуюча тварина» (NEA) • Молодший шкільний вік
      </p>
    </div>
  );
};
