"use client";

import { useState } from "react";
import { Calculator } from "lucide-react";
import { AdSlot } from "@/components/AdSlot";

export default function AgeCalculatorPage() {
  const [dob, setDob] = useState("2000-01-01");
  const [asOn, setAsOn] = useState("2026-08-01");

  const calc = () => {
    const d1 = new Date(dob);
    const d2 = new Date(asOn);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d2 < d1) return null;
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

  const res = calc();

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-300 rounded-lg overflow-hidden shadow-xs">
        <div className="bg-[#0A2540] text-white px-4 py-3 border-b-4 border-[#046BD2] flex items-center gap-2">
          <Calculator className="w-5 h-5 text-amber-300" />
          <h1 className="text-lg font-extrabold">Govt Exam Age Calculator 2026</h1>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-bold text-slate-700">
              Date of Birth (DOB)
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-bold text-slate-700">
              Age As On (Cut-off Date in Notification)
              <input
                type="date"
                value={asOn}
                onChange={(e) => setAsOn(e.target.value)}
                className="mt-1 w-full border border-slate-300 rounded-md px-3 py-2 text-sm"
              />
            </label>
          </div>
          {res ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
              <div className="text-xs font-bold uppercase text-slate-600">Exact Age on Cut-off Date</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0A2540] mt-1">
                {res.years} Years, {res.months} Months, {res.days} Days
              </div>
              <div className="text-xs text-slate-600 mt-1">Total Days: {res.totalDays.toLocaleString("en-IN")} days</div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs font-bold text-red-700">
              Please select a valid DOB earlier than the cut-off date.
            </div>
          )}
        </div>
      </div>
      <AdSlot placement="infeed" />
      <AdSlot placement="multiplex" />
    </div>
  );
}
