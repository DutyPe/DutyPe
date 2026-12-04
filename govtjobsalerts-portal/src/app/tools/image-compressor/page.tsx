"use client";

import { useState } from "react";
import { FileArchive, Download } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";

export default function ImageCompressorPage() {
  const [targetKb, setTargetKb] = useState(40);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSizeKb, setOutputSizeKb] = useState<number>(0);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let q = 0.88;
      let dataUrl = canvas.toDataURL("image/jpeg", q);
      while (q > 0.15 && (dataUrl.length * 0.75) / 1024 > targetKb) {
        q -= 0.08;
        dataUrl = canvas.toDataURL("image/jpeg", q);
      }
      setOutputUrl(dataUrl);
      setOutputSizeKb(Math.round((dataUrl.length * 0.75) / 1024));
    };
    img.src = URL.createObjectURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-[#046BD2] flex items-center gap-2">
          <FileArchive className="w-5 h-5 text-amber-300" />
          <h1 className="text-lg font-extrabold">Passport Photo &amp; Signature KB Compressor</h1>
        </div>
        <div className="p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-700">
              Target Size (KB):
              <select value={targetKb} onChange={(e) => setTargetKb(Number(e.target.value))} className="ml-2 border border-slate-300 rounded px-2.5 py-1.5 text-sm">
                <option value={20}>20 KB (SSC / IBPS Signature)</option>
                <option value={40}>40 KB (SSC / UPSC Photo)</option>
                <option value={50}>50 KB (Railway / State PSC)</option>
                <option value={100}>100 KB (Document Scan)</option>
              </select>
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="text-xs font-semibold"
            />
          </div>
          {outputUrl && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row items-center gap-4">
              <img src={outputUrl} alt="Compressed preview" className="max-h-40 rounded border border-slate-300" />
              <div className="space-y-2">
                <div className="text-sm font-extrabold text-[#0A2540]">Compressed Size: ~{outputSizeKb} KB</div>
                <a
                  href={outputUrl}
                  download={`dutype-photo-${outputSizeKb}kb.jpg`}
                  className="inline-flex items-center gap-1.5 bg-[#046BD2] text-white font-bold text-xs px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  <Download className="w-4 h-4" /> Download Compressed JPG
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
      <AdSlot placement="infeed" />
      <AdSlot placement="multiplex" />
    </div>
  );
}
