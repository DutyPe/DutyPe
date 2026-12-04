"use client";

import { useState } from "react";
import { Percent } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";

export default function MarksCalculatorPage() {
  const [correct, setCorrect] = useState(65);
  const [wrong, setWrong] = useState(12);
  const [marksPerQ, setMarksPerQ] = useState(1);
  const [negRatio, setNegRatio] = useState(0.25);
  const [totalQ, setTotalQ] = useState(100);

  const positive = correct * marksPerQ;
  const penalty = wrong * marksPerQ * negRatio;
  const netScore = Math.max(0, Number((positive - penalty).toFixed(2)));
  const maxMarks = totalQ * marksPerQ;
  const percentage = maxMarks > 0 ? ((netScore / maxMarks) * 100).toFixed(2) : "0.00";

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-[#046BD2] flex items-center gap-2">
          <Percent className="w-5 h-5 text-emerald-300" />
          <h1 className="text-lg font-extrabold">Exam Marks &amp; Negative Marking Calculator</h1>
        </div>
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="text-xs font-bold text-slate-700">
            Total Questions
            <input type="number" value={totalQ} onChange={(e) => setTotalQ(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded px-2.5 py-2 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Correct Answers
            <input type="number" value={correct} onChange={(e) => setCorrect(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded px-2.5 py-2 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Wrong Answers
            <input type="number" value={wrong} onChange={(e) => setWrong(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded px-2.5 py-2 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Marks / Question
            <input type="number" step="0.5" value={marksPerQ} onChange={(e) => setMarksPerQ(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded px-2.5 py-2 text-sm" />
          </label>
          <label className="text-xs font-bold text-slate-700">
            Negative Marking
            <select value={negRatio} onChange={(e) => setNegRatio(Number(e.target.value))} className="mt-1 w-full border border-slate-300 rounded px-2.5 py-2 text-sm">
              <option value={0}>No Negative (0)</option>
              <option value={0.25}>1/4th (-0.25)</option>
              <option value={0.33}>1/3rd (-0.33)</option>
              <option value={0.5}>1/2 (-0.50)</option>
            </select>
          </label>
        </div>
        <div className="px-4 pb-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 grid grid-cols-3 text-center gap-2">
            <div>
              <div className="text-xs font-bold text-slate-600">Net Score</div>
              <div className="text-2xl font-extrabold text-[#0A2540]">{netScore} / {maxMarks}</div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600">Penalty Deducted</div>
              <div className="text-2xl font-extrabold text-red-700">-{penalty.toFixed(2)}</div>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-600">Percentage</div>
              <div className="text-2xl font-extrabold text-emerald-700">{percentage}%</div>
            </div>
          </div>
        </div>
      </div>
      <AdSlot placement="infeed" />
      <AdSlot placement="multiplex" />
    </div>
  );
}
