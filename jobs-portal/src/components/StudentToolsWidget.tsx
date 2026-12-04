"use client";

import { useState } from "react";
import { Calculator, Download, FileArchive, Percent } from "lucide-react";

type ToolTab = "age" | "marks" | "photo";

export function StudentToolsWidget() {
  const [activeTab, setActiveTab] = useState<ToolTab>("age");

  // Age Calculator State
  const [dob, setDob] = useState("2000-01-01");
  const [asOn, setAsOn] = useState("2026-08-01");

  // Percentage / CGPA / Negative Marks State
  const [totalQ, setTotalQ] = useState(100);
  const [correct, setCorrect] = useState(72);
  const [wrong, setWrong] = useState(8);
  const [marksPerQ, setMarksPerQ] = useState(1);
  const [negRatio, setNegRatio] = useState(0.25);
  const [cgpa, setCgpa] = useState(8.2);

  // Photo / Signature Compressor State
  const [targetKb, setTargetKb] = useState(35);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSizeKb, setOutputSizeKb] = useState(0);

  const calcAge = () => {
    const d1 = new Date(dob);
    const d2 = new Date(asOn);
    if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d2 < d1) return null;
    let years = d2.getFullYear() - d1.getFullYear();
    let months = d2.getMonth() - d1.getMonth();
    let days = d2.getDate() - d1.getDate();
    if (days < 0) {
      months -= 1;
      days += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    const totalDays = Math.floor((d2.getTime() - d1.getTime()) / 86400000);
    return { years, months, days, totalDays };
  };

  const ageRes = calcAge();
  const netScore = Math.max(0, Number((correct * marksPerQ - wrong * marksPerQ * negRatio).toFixed(2)));
  const maxMarks = Math.max(1, totalQ * marksPerQ);
  const percentage = ((netScore / maxMarks) * 100).toFixed(2);
  const cgpaPercent = (Math.min(10, Math.max(0, cgpa)) * 9.5).toFixed(2);

  const handleCompress = (file: File | undefined) => {
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxDim = 750;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(120, Math.round(img.width * scale));
      canvas.height = Math.max(60, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let q = 0.88;
      let dataUrl = canvas.toDataURL("image/jpeg", q);
      while (q > 0.12 && (dataUrl.length * 0.75) / 1024 > targetKb) {
        q -= 0.08;
        dataUrl = canvas.toDataURL("image/jpeg", q);
      }
      setOutputUrl(dataUrl);
      setOutputSizeKb(Math.max(1, Math.round((dataUrl.length * 0.75) / 1024)));
    };
    img.src = URL.createObjectURL(file);
  };

  return (
    <section id="tools" className="scroll-mt-24 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
      <div className="bg-[#0F2942] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold">Free Govt Exam &amp; Application Utilities</h2>
          <p className="text-[11.5px] text-slate-300">Runs 100% locally in your browser · Instant privacy-safe tools</p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("age")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "age" ? "bg-[#059669] text-white" : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" /> Age Calculator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("marks")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "marks" ? "bg-[#059669] text-white" : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            <Percent className="w-3.5 h-3.5" /> % &amp; CGPA Calculator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("photo")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              activeTab === "photo" ? "bg-[#059669] text-white" : "bg-white/10 text-slate-200 hover:bg-white/20"
            }`}
          >
            <FileArchive className="w-3.5 h-3.5" /> Photo / Signature (20–50KB)
          </button>
        </div>
      </div>

      <div className="p-4">
        {activeTab === "age" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block text-xs font-bold text-slate-700">
                Date of Birth (DOB)
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                />
              </label>
              <label className="block text-xs font-bold text-slate-700">
                Age As On (Cut-off Date in Notification)
                <input
                  type="date"
                  value={asOn}
                  onChange={(e) => setAsOn(e.target.value)}
                  className="mt-1.5 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#1D4ED8]"
                />
              </label>
            </div>
            {ageRes ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Exact Age on Cut-off Date</div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#0F2942] mt-1 tabular-nums">
                  {ageRes.years} Years, {ageRes.months} Months, {ageRes.days} Days
                </div>
                <div className="text-xs text-slate-600 mt-1 tabular-nums">
                  Total Duration: {ageRes.totalDays.toLocaleString("en-IN")} days
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs font-bold text-[#DC2626]">
                Please choose a Date of Birth earlier than the Notification Cut-off Date.
              </div>
            )}
          </div>
        )}

        {activeTab === "marks" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <label className="text-xs font-bold text-slate-700">
                Total Questions
                <input type="number" value={totalQ} onChange={(e) => setTotalQ(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm tabular-nums" />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Correct
                <input type="number" value={correct} onChange={(e) => setCorrect(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm tabular-nums" />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Wrong
                <input type="number" value={wrong} onChange={(e) => setWrong(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm tabular-nums" />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Marks / Q
                <input type="number" step="0.5" value={marksPerQ} onChange={(e) => setMarksPerQ(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm tabular-nums" />
              </label>
              <label className="text-xs font-bold text-slate-700">
                Negative Ratio
                <select value={negRatio} onChange={(e) => setNegRatio(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm bg-white">
                  <option value={0}>0 (No Negative)</option>
                  <option value={0.25}>1/4th (-0.25)</option>
                  <option value={0.33}>1/3rd (-0.33)</option>
                  <option value={0.5}>1/2 (-0.50)</option>
                </select>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-around text-center">
                <div>
                  <div className="text-[11px] font-bold text-slate-600">Net Score</div>
                  <div className="text-xl font-extrabold text-[#0F2942] tabular-nums">{netScore} / {maxMarks}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-600">Score %</div>
                  <div className="text-xl font-extrabold text-[#059669] tabular-nums">{percentage}%</div>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <label className="text-xs font-bold text-slate-700">
                  Quick CGPA to %
                  <input type="number" step="0.1" max={10} min={0} value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} className="mt-1 w-24 border border-slate-300 rounded-lg px-2 py-1.5 text-sm bg-white tabular-nums" />
                </label>
                <div className="text-right">
                  <div className="text-[11px] font-bold text-slate-600">Equivalent % (×9.5)</div>
                  <div className="text-xl font-extrabold text-[#1D4ED8] tabular-nums">{cgpaPercent}%</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "photo" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <label className="text-xs font-bold text-slate-700">
                Target Limit (KB):
                <select
                  value={targetKb}
                  onChange={(e) => setTargetKb(Number(e.target.value))}
                  className="ml-2 border border-slate-300 rounded-lg px-3 py-1.5 text-sm bg-white tabular-nums"
                >
                  <option value={20}>20 KB (SSC / IBPS Signature)</option>
                  <option value={35}>35 KB (SSC / UPSC Passport Photo)</option>
                  <option value={50}>50 KB (Railway / State PSC Photo)</option>
                </select>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleCompress(e.target.files?.[0])}
                className="text-xs font-semibold text-slate-700"
              />
            </div>
            {outputUrl && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
                <img src={outputUrl} alt="Compressed preview" className="max-h-36 rounded-lg border border-slate-300" />
                <div className="space-y-2">
                  <div className="text-sm font-extrabold text-[#0F2942] tabular-nums">
                    Ready Size: ~{outputSizeKb} KB (JPEG)
                  </div>
                  <a
                    href={outputUrl}
                    download={`dutype-resized-${outputSizeKb}kb.jpg`}
                    className="inline-flex items-center gap-1.5 bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg"
                  >
                    <Download className="w-4 h-4" /> Download Compressed JPG
                  </a>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
