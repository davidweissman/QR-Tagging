"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

interface UploadModalProps {
  wallId: string;
  onClose: () => void;
}

export default function UploadModal({ wallId, onClose }: UploadModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setError(null);

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      // 1. Get signed upload URL
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name }),
      });

      if (!res.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { signedUrl, path, token } = await res.json();

      // 2. Upload directly to Supabase Storage
      const uploadRes = await fetch(signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
          "x-upsert": "true",
        },
        body: file,
      });

      if (!uploadRes.ok) {
        throw new Error("Failed to upload image");
      }

      // 3. Confirm upload — insert tag row
      const confirmRes = await fetch("/api/confirm-upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path }),
      });

      if (!confirmRes.ok) {
        throw new Error("Failed to confirm upload");
      }

      // Refresh the page to show new tag
      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md border border-border bg-background p-6 sm:m-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl uppercase tracking-widest">
            Leave your mark
          </h2>
          <button
            onClick={onClose}
            className="font-mono text-foreground/60 hover:text-foreground"
          >
            X
          </button>
        </div>

        {!preview ? (
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center border border-dashed border-border py-16 transition-colors hover:border-neon hover:text-neon"
          >
            <span className="font-display text-lg uppercase tracking-widest">
              Tap to capture
            </span>
            <span className="mt-1 font-mono text-xs text-foreground/40">
              Camera or gallery
            </span>
          </button>
        ) : (
          <div className="border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Preview" className="w-full" />
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {error && (
          <p className="mt-3 font-mono text-sm text-red-500">{error}</p>
        )}

        <div className="mt-4 flex gap-3">
          {preview && (
            <button
              onClick={() => {
                setFile(null);
                setPreview(null);
              }}
              className="flex-1 border border-border px-4 py-3 font-mono text-sm uppercase tracking-wider text-foreground/60 transition-colors hover:text-foreground"
            >
              Retake
            </button>
          )}
          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="flex-1 bg-neon px-4 py-3 font-mono text-sm uppercase tracking-wider text-background transition-opacity disabled:opacity-30"
          >
            {uploading ? "Uploading..." : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}
