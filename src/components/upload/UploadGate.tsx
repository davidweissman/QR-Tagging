"use client";

import { useState } from "react";
import UploadModal from "./UploadModal";

interface UploadGateProps {
  wallId: string;
}

export default function UploadGate({ wallId }: UploadGateProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center bg-neon text-background shadow-lg transition-transform active:scale-95"
        aria-label="Upload a tag"
      >
        <span className="text-3xl font-bold leading-none">+</span>
      </button>

      {isOpen && (
        <UploadModal wallId={wallId} onClose={() => setIsOpen(false)} />
      )}
    </>
  );
}
