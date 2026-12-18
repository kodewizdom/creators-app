import { Warning } from '@phosphor-icons/react';
import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { PrimaryButton } from '../auth/PrimaryButton';

interface CropPhotoModalProps {
  imageSrc: string | null;
  initialFailed?: boolean;
  onCancel: () => void;
  onSave: (croppedDataUrl: string) => void;
}

const PREVIEW_SIZE = 376;
const CROP_DIAMETER = 280;
const EXPORT_SIZE = 300;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export function CropPhotoModal({
  imageSrc,
  initialFailed = false,
  onCancel,
  onSave,
}: CropPhotoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [uploadFailed, setUploadFailed] = useState(initialFailed);
  const [loadErrored, setLoadErrored] = useState(false);
  const [activeSrc, setActiveSrc] = useState<string | null>(imageSrc);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [boxSize, setBoxSize] = useState(PREVIEW_SIZE);
  const [dragging, setDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);
  const pressedOutsideRef = useRef(false);

  const headingId = useId();
  const zoomId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const previewEl = previewRef.current;
    const observer =
      previewEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const width = entries[0]?.contentRect.width;
            if (width) setBoxSize(width);
          })
        : null;

    if (previewEl && observer) {
      observer.observe(previewEl);
    }

    return () => {
      observer?.disconnect();
      if (dialog.open) {
        dialog.close();
      }
    };
  }, []);

  const computeBaseRenderSize = (natWidth: number, natHeight: number, boxSize: number) => {
    if (!natWidth || !natHeight) {
      return { width: boxSize, height: boxSize };
    }
    const scale = Math.max(boxSize / natWidth, boxSize / natHeight);
    return {
      width: natWidth * scale,
      height: natHeight * scale,
    };
  };

  const clampOffset = (nextX: number, nextY: number, currentZoom: number) => {
    const currentBox = previewRef.current?.clientWidth || boxSize;
    const base = computeBaseRenderSize(naturalSize.width, naturalSize.height, currentBox);
    const cropBox = currentBox * (CROP_DIAMETER / PREVIEW_SIZE);
    const maxOffsetX = Math.max(0, (base.width * currentZoom - cropBox) / 2);
    const maxOffsetY = Math.max(0, (base.height * currentZoom - cropBox) / 2);
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nextX)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, nextY)),
    };
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (uploadFailed) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    setOffset(clampOffset(dragStartRef.current.origX + dx, dragStartRef.current.origY + dy, zoom));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleRetry = () => {
    setUploadFailed(false);
    if (loadErrored || !activeSrc) {
      setLoadErrored(false);
      setActiveSrc('/images/sample-avatar.png');
    }
  };

  const handleSave = () => {
    const img = imgRef.current;
    const previewEl = previewRef.current;
    if (!img || !activeSrc || !img.complete || img.naturalWidth === 0) {
      if (activeSrc) onSave(activeSrc);
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = EXPORT_SIZE;
      canvas.height = EXPORT_SIZE;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onSave(activeSrc);
        return;
      }

      const currentBox = previewEl?.clientWidth || boxSize;
      const cropBox = currentBox * (CROP_DIAMETER / PREVIEW_SIZE);
      const base = computeBaseRenderSize(img.naturalWidth, img.naturalHeight, currentBox);
      const drawnWidth = base.width * zoom;
      const drawnHeight = base.height * zoom;

      const scaleOut = EXPORT_SIZE / cropBox;
      const dx = (EXPORT_SIZE - drawnWidth * scaleOut) / 2 + offset.x * scaleOut;
      const dy = (EXPORT_SIZE - drawnHeight * scaleOut) / 2 + offset.y * scaleOut;

      ctx.clearRect(0, 0, EXPORT_SIZE, EXPORT_SIZE);
      ctx.drawImage(img, dx, dy, drawnWidth * scaleOut, drawnHeight * scaleOut);
      onSave(canvas.toDataURL('image/png'));
    } catch {
      onSave(activeSrc);
    }
  };

  const isOutsideCard = (clientX: number, clientY: number) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom
    );
  };

  const sliderProgress = `${((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%`;
  const baseRender = computeBaseRenderSize(naturalSize.width, naturalSize.height, boxSize);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideCard(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideCard(e.clientX, e.clientY)) {
          onCancel();
        }
        pressedOutsideRef.current = false;
      }}
      className="crop-dialog"
    >
      <div
        ref={cardRef}
        className="flex max-h-[calc(100dvh-2rem)] w-[min(440px,calc(100vw-2rem))] flex-col items-center gap-[20px] overflow-y-auto rounded-[20px] bg-card p-6 shadow-[0_12px_40px_rgba(0,0,0,0.25)] sm:p-[32px] short:w-[min(370px,calc(100vw-2rem))] short:gap-[16px] short:rounded-[17px] short:px-[28px] short:py-[26px] sm:short:px-[28px] sm:short:py-[26px]"
      >
        {uploadFailed ? (
          <>
            <div className="flex w-full flex-col items-center gap-1.5 text-center short:gap-1">
              <h1
                id={headingId}
                className="font-inter text-[22px] leading-[28px] font-bold text-text-primary short:text-[18.5px] short:leading-[24px]"
              >
                Upload failed
              </h1>
              <p className="w-full max-w-[376px] font-inter text-[13px] leading-[18px] font-normal text-text-secondary short:text-[11.5px] short:leading-[16px]">
                Check your connection and try again.
              </p>
            </div>

            <div className="flex aspect-square w-full max-w-[376px] flex-col items-center justify-center gap-[14px] rounded-[12px] bg-chip short:max-w-[min(306px,46dvh)] short:gap-3">
              <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-card short:h-[46px] short:w-[46px]">
                <Warning
                  size={28}
                  weight="regular"
                  className="text-text-primary short:h-[23px] short:w-[23px]"
                  aria-hidden="true"
                />
              </div>
              <span className="font-inter text-[14px] leading-[20px] font-medium text-text-primary short:text-[12px] short:leading-[17px]">
                Upload failed
              </span>
            </div>

            <div className="flex w-full items-center gap-3 short:gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex flex-1 cursor-pointer items-center justify-center rounded-[8px] py-[14px] font-inter text-[14px] font-medium text-text-secondary transition-colors hover:bg-chip hover:text-text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:rounded-[7px] short:py-[10px] short:text-[12.5px]"
              >
                Cancel
              </button>
              <PrimaryButton type="button" onClick={handleRetry} className="flex-1">
                Try Again
              </PrimaryButton>
            </div>
          </>
        ) : (
          <>
            <div className="flex w-full flex-col items-center gap-1.5 text-center short:gap-1">
              <h1
                id={headingId}
                className="font-inter text-[22px] leading-[28px] font-bold text-text-primary short:text-[18.5px] short:leading-[24px]"
              >
                Crop your photo
              </h1>
              <p className="w-full max-w-[376px] font-inter text-[13px] leading-[18px] font-normal text-text-secondary short:text-[11.5px] short:leading-[16px]">
                For best results, use a PNG or JPG image at least 300 × 300px.
              </p>
            </div>

            <div
              ref={previewRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative flex aspect-square w-full max-w-[376px] touch-none items-center justify-center overflow-hidden rounded-[12px] bg-[#17171C] select-none cursor-grab active:cursor-grabbing short:max-w-[min(306px,46dvh)] short:rounded-[10px]"
            >
              {activeSrc ? (
                <img
                  ref={imgRef}
                  src={activeSrc}
                  alt="Uploaded avatar preview"
                  draggable={false}
                  onLoad={(e) => {
                    if (previewRef.current?.clientWidth) {
                      setBoxSize(previewRef.current.clientWidth);
                    }
                    setNaturalSize({
                      width: e.currentTarget.naturalWidth,
                      height: e.currentTarget.naturalHeight,
                    });
                  }}
                  onError={() => {
                    if (activeSrc !== '/images/sample-avatar.png') {
                      setLoadErrored(true);
                      setUploadFailed(true);
                    }
                  }}
                  style={{
                    width: `${baseRender.width}px`,
                    height: `${baseRender.height}px`,
                    transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                  }}
                  className="pointer-events-none max-w-none origin-center"
                />
              ) : null}

              <div
                className="pointer-events-none absolute h-[74.47%] w-[74.47%] rounded-full border-2 border-white shadow-[0_0_0_2000px_rgba(0,0,0,0.3)]"
                aria-hidden="true"
              />
            </div>

            <div className="w-full">
              <label htmlFor={zoomId} className="sr-only">
                Zoom
              </label>
              <input
                id={zoomId}
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.05}
                value={zoom}
                aria-valuetext={`${Math.round(zoom * 100)}%`}
                style={{ '--slider-progress': sliderProgress } as CSSProperties}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                className="crop-zoom-slider"
              />
            </div>

            <div className="flex w-full items-center gap-3 short:gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="flex flex-1 cursor-pointer items-center justify-center rounded-[8px] py-[14px] font-inter text-[14px] font-medium text-text-secondary transition-colors hover:bg-chip hover:text-text-action focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-action short:rounded-[7px] short:py-[10px] short:text-[12.5px]"
              >
                Cancel
              </button>
              <PrimaryButton type="button" onClick={handleSave} className="flex-1">
                Save Photo
              </PrimaryButton>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
