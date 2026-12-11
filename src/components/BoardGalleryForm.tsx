import { useRef, useState } from 'react';
import { ImagePlus, Upload } from 'lucide-react';
import type { TranslationBundle } from '../data/translations';
import type { GalleryCategory, GalleryItem } from '../types/club';
import { ImageUploadError, processImageFileForGallery } from '../utils/imageUpload';

interface PresetImage {
  label: string;
  url: string;
}

interface BoardGalleryFormProps {
  t: TranslationBundle['board'];
  galForm: Omit<GalleryItem, 'id' | 'authorUid'>;
  presets: PresetImage[];
  onChange: (next: Omit<GalleryItem, 'id' | 'authorUid'>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export function BoardGalleryForm({
  t,
  galForm,
  presets,
  onChange,
  onSubmit,
  onCancel,
}: BoardGalleryFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<{
    fileName: string;
    width: number;
    height: number;
    estimatedKb: number;
  } | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const isUploadedDataUrl = galForm.imageUrl.startsWith('data:image/');

  const handleImageFile = async (file: File | undefined | null) => {
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const processed = await processImageFileForGallery(file);
      onChange({ ...galForm, imageUrl: processed.dataUrl });
      setUploadMeta({
        fileName: file.name,
        width: processed.width,
        height: processed.height,
        estimatedKb: processed.estimatedKb,
      });
    } catch (error) {
      if (error instanceof ImageUploadError) {
        if (error.code === 'INVALID_TYPE') {
          setUploadError(t.galleryUpload.errInvalidType);
        } else if (error.code === 'FILE_TOO_LARGE' || error.code === 'ENCODE_TOO_LARGE') {
          setUploadError(t.galleryUpload.errTooLarge);
        } else {
          setUploadError(t.galleryUpload.errFailed);
        }
      } else {
        setUploadError(t.galleryUpload.errFailed);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] rounded-xl p-5 space-y-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          placeholder="Titel (DE)"
          value={galForm.titleDe}
          onChange={(e) => onChange({ ...galForm, titleDe: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
        <input
          placeholder="Naslov (HR)"
          value={galForm.titleHr}
          onChange={(e) => onChange({ ...galForm, titleHr: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
        <input
          placeholder="Title (EN)"
          value={galForm.titleEn}
          onChange={(e) => onChange({ ...galForm, titleEn: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <select
          value={galForm.category}
          onChange={(e) =>
            onChange({
              ...galForm,
              category: e.target.value as GalleryCategory,
            })
          }
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        >
          <option value="stage">Bühne / Pozornica</option>
          <option value="costumes">Trachten / Narodne nošnje</option>
          <option value="rehearsal">Proben / Probe</option>
        </select>
        <input
          placeholder="Region (z. B. Posavina)"
          value={galForm.region}
          onChange={(e) => onChange({ ...galForm, region: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
        <input
          placeholder="Jahr (z. B. 2026)"
          value={galForm.year}
          onChange={(e) => onChange({ ...galForm, year: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
        />
        <input
          type="number"
          min={1}
          max={100000}
          aria-label={t.orderLabel}
          placeholder={t.orderLabel}
          value={galForm.sortOrder ?? ''}
          onChange={(e) =>
            onChange({
              ...galForm,
              sortOrder:
                e.target.value === ''
                  ? undefined
                  : Math.max(1, Math.min(100000, Math.trunc(Number(e.target.value) || 1))),
            })
          }
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg tabular-nums"
        />
      </div>

      {/* Direct Photo Upload + Live Preview */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-4 items-stretch">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleImageFile(e.dataTransfer.files?.[0]);
          }}
          className={`p-4 rounded-xl border-2 border-dashed transition-colors flex flex-col justify-between gap-3 ${
            isDragging
              ? 'border-[#9E1B24] dark:border-[#E0525C] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/15'
              : 'border-[#E4DDD3] dark:border-[#332D27] bg-[#FAF8F5] dark:bg-[#141210]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] flex items-center gap-1.5">
                <ImagePlus
                  className="w-4 h-4 text-[#9E1B24] dark:text-[#E0525C] shrink-0"
                  aria-hidden="true"
                />
                <span>{t.galleryUpload.dropTitle}</span>
              </p>
              <p className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                {t.galleryUpload.dropHint}
              </p>
            </div>

            <div>
              <input
                ref={fileInputRef}
                id="gallery-photo-upload-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={(e) => {
                  void handleImageFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
                className="sr-only"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {uploading ? t.galleryUpload.processing : t.galleryUpload.pickBtn}
                </span>
              </button>
            </div>
          </div>

          {uploadError && (
            <p
              className="text-xs text-[#9E1B24] dark:text-[#FCA5A5] bg-[#9E1B24]/5 dark:bg-[#9E1B24]/20 border border-[#9E1B24]/25 dark:border-[#E0525C]/40 rounded-lg px-3 py-2"
              role="alert"
            >
              {uploadError}
            </p>
          )}

          {uploadMeta && isUploadedDataUrl && (
            <p className="text-[11px] font-semibold text-[#14532D] dark:text-[#6EE7B7] tabular-nums">
              {t.galleryUpload.uploadedBadge}: {uploadMeta.fileName} ({uploadMeta.width}×
              {uploadMeta.height} · ~{uploadMeta.estimatedKb} KB)
            </p>
          )}

          <div className="space-y-1.5 pt-1 border-t border-[#E4DDD3] dark:border-[#332D27]">
            <label
              htmlFor="gallery-image-url-input"
              className="block text-[11px] font-semibold text-[#5C554E] dark:text-[#B5ACA3]"
            >
              {t.galleryUpload.urlLabel}
            </label>
            <input
              id="gallery-image-url-input"
              required={!isUploadedDataUrl}
              placeholder={
                isUploadedDataUrl
                  ? `${t.galleryUpload.uploadedBadge} ✓`
                  : 'https://... oder Vereinsarchiv'
              }
              value={isUploadedDataUrl ? '' : galForm.imageUrl}
              onChange={(e) => {
                setUploadMeta(null);
                setUploadError('');
                onChange({ ...galForm, imageUrl: e.target.value });
              }}
              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] text-[#5C554E] dark:text-[#B5ACA3]">
                {t.galleryUpload.presetsLabel}:
              </span>
              {presets.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => {
                    setUploadMeta(null);
                    setUploadError('');
                    onChange({ ...galForm, imageUrl: preset.url });
                  }}
                  className="px-2 py-0.5 text-[11px] bg-white dark:bg-[#1D1A17] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded hover:border-[#9E1B24] dark:hover:border-[#E0525C] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Image Thumbnail Preview */}
        <div className="rounded-xl border border-[#E4DDD3] dark:border-[#332D27] bg-[#FAF8F5] dark:bg-[#141210] overflow-hidden flex items-center justify-center min-h-[140px]">
          {galForm.imageUrl ? (
            <img
              src={galForm.imageUrl}
              alt={galForm.titleDe || 'Vorschau'}
              referrerPolicy="no-referrer"
              className="w-full h-full max-h-44 object-cover"
            />
          ) : (
            <ImagePlus className="w-6 h-6 text-[#5C554E]" aria-hidden="true" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <textarea
          rows={2}
          placeholder="Bildtext (DE)"
          value={galForm.captionDe}
          onChange={(e) => onChange({ ...galForm, captionDe: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
        <textarea
          rows={2}
          placeholder="Opis (HR)"
          value={galForm.captionHr}
          onChange={(e) => onChange({ ...galForm, captionHr: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
        <textarea
          rows={2}
          placeholder="Caption (EN)"
          value={galForm.captionEn}
          onChange={(e) => onChange({ ...galForm, captionEn: e.target.value })}
          className="px-3 py-2 text-sm bg-[#FAF8F5] dark:bg-[#141210] border border-[#E4DDD3] dark:border-[#332D27] text-[#1A1816] dark:text-[#F5F1EB] rounded-lg"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB]">
          <input
            type="checkbox"
            checked={galForm.published}
            onChange={(e) => onChange({ ...galForm, published: e.target.checked })}
          />
          <span>{t.published}</span>
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3 py-1.5 text-xs font-semibold text-[#1A1816] dark:text-[#F5F1EB] border border-[#E4DDD3] dark:border-[#332D27] rounded-lg hover:bg-[#FAF8F5] dark:hover:bg-[#25211D] cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            disabled={uploading || !galForm.imageUrl.trim()}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#9E1B24] rounded-lg hover:bg-[#82151D] disabled:opacity-60 cursor-pointer"
          >
            {t.save}
          </button>
        </div>
      </div>
    </form>
  );
}
