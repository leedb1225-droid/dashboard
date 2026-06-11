"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

interface Course {
  순번: string;
  학기: string;
  "대학(원)": string;
  "학과(부)": string;
  학년: string;
  이수구분: string;
  학수번호: string;
  교과목명: string;
  담당교수: string;
  학점: string;
  정원: string;
  수강: string;
  "수강(남)": string;
  "수강(여)": string;
  강의실: string;
  "시간표(교시)": string;
  "시간표(시간)": string;
  원어강의: string;
  수업방법: string;
  수업유형: string;
}

const PASTEL_COLORS = [
  { bg: "#FFF0F0", text: "#C0392B", border: "#FFD2D2" }, // Soft Red
  { bg: "#EAFaf1", text: "#27AE60", border: "#D5F5E3" }, // Soft Green
  { bg: "#EBF5FB", text: "#2980B9", border: "#D4E6F1" }, // Soft Blue
  { bg: "#FEF9E7", text: "#D4AC0D", border: "#FCF3CF" }, // Soft Yellow
  { bg: "#F4ECF7", text: "#8E44AD", border: "#E8DAEF" }, // Soft Purple
  { bg: "#FDEDEC", text: "#CB4335", border: "#FADBD8" }, // Soft Coral
  { bg: "#E8F8F5", text: "#16A085", border: "#D1F2EB" }, // Soft Teal
  { bg: "#F5EEF8", text: "#9B59B6", border: "#EBDEF0" }, // Soft Violet
  { bg: "#FDF2E9", text: "#E67E22", border: "#FDEBD0" }, // Soft Orange
  { bg: "#EAECEE", text: "#5D6D7E", border: "#D5D8DC" }, // Soft Gray
];

const getCourseColor = (courseId: string, timetableList: Course[]) => {
  if (!courseId || !timetableList) return PASTEL_COLORS[0];
  const index = timetableList.findIndex((c) => c.학수번호 === courseId);
  if (index === -1) return PASTEL_COLORS[0];
  return PASTEL_COLORS[index % PASTEL_COLORS.length];
};

export default function TimetablePage() {
  const router = useRouter();
  const [timetable, setTimetable] = useState<Course[]>([]);
  const [isClient, setIsClient] = useState(false);

  // Total credits calculation
  const totalCredits = useMemo(() => {
    return timetable.reduce((acc, course) => {
      const credit = parseInt(course["학점"] || "0", 10);
      return acc + (isNaN(credit) ? 0 : credit);
    }, 0);
  }, [timetable]);

  // Load timetable from localStorage on mount
  useEffect(() => {
    setIsClient(true);
    const savedTimetable = localStorage.getItem("inu_timetable");
    if (savedTimetable) {
      try {
        setTimetable(JSON.parse(savedTimetable));
      } catch (e) {
        console.error("Failed to load timetable", e);
      }
    }
  }, []);

  // Sync to localStorage when state changes
  const updateTimetable = (newTimetable: Course[]) => {
    setTimetable(newTimetable);
    localStorage.setItem("inu_timetable", JSON.stringify(newTimetable));
  };

  // Remove Course Handler
  const handleRemoveCourse = (courseId: string) => {
    const updated = timetable.filter((c) => c.학수번호 !== courseId);
    updateTimetable(updated);
  };

  // Clear All Courses
  const handleClearAll = () => {
    if (window.confirm("시간표의 모든 과목을 비우시겠습니까?")) {
      updateTimetable([]);
    }
  };

  // Timetable grid parsing logic
  const timetableGrid = useMemo(() => {
    const grid: Record<string, Record<number, Course>> = {
      월: {}, 화: {}, 수: {}, 목: {}, 금: {}
    };

    timetable.forEach((course) => {
      const timeStr = course["시간표(교시)"] || "";
      const cleanStr = timeStr.replace(/\s+/g, "");
      const dayIndices = [];
      const days = ["월", "화", "수", "목", "금"];
      for (let i = 0; i < cleanStr.length; i++) {
        if (days.includes(cleanStr[i])) {
          dayIndices.push({ day: cleanStr[i], index: i });
        }
      }

      for (let i = 0; i < dayIndices.length; i++) {
        const current = dayIndices[i];
        const nextIndex = i + 1 < dayIndices.length ? dayIndices[i + 1].index : cleanStr.length;
        const segment = cleanStr.substring(current.index + 1, nextIndex);
        const isNight = segment.includes("야");
        
        const regex = /(\d+)(?:-(\d+))?/g;
        let match;
        const parsedPeriods = new Set<number>();
        while ((match = regex.exec(segment)) !== null) {
          const start = parseInt(match[1], 10);
          const end = match[2] ? parseInt(match[2], 10) : start;
          for (let p = start; p <= end; p++) {
            if (isNight) {
              parsedPeriods.add(p + 9);
            } else {
              parsedPeriods.add(p);
            }
          }
        }

        parsedPeriods.forEach((period) => {
          if (period >= 1 && period <= 12) {
            grid[current.day][period] = course;
          }
        });
      }
    });

    return grid;
  }, [timetable]);

  const daysOfWeek = ["월", "화", "수", "목", "금"];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  if (!isClient) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 text-slate-500 font-sans">
        시간표를 불러오는 중...
      </div>
    );
  }

  return (
    <div className={`${inter.className} min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col`}>
      {/* Header */}
      <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 lg:px-8 flex items-center justify-between shrink-0 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
          >
            <span>←</span> 대시보드 홈
          </button>
          <div className="w-px h-5 bg-slate-200 hidden sm:block"></div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🗓️</span>
            <h1 className="font-bold text-lg text-slate-900 leading-tight">내 시간표 관리</h1>
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 font-bold px-2.5 py-0.5 rounded-full text-xs ml-2">
              총 {totalCredits}학점 수강
            </span>
          </div>
        </div>

        {timetable.length > 0 && (
          <button
            onClick={handleClearAll}
            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold rounded-lg text-xs transition-all cursor-pointer border border-rose-200/50"
          >
            전체 비우기
          </button>
        )}
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        
        {/* Left Side: Course List Table */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col h-full min-h-[400px]">
            <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-white shrink-0">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">추가된 강좌 목록</h2>
                <p className="text-[11px] text-slate-500 mt-1">총 {timetable.length}개 강좌가 담겨 있습니다.</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto max-h-[600px] scrollbar-thin">
              {timetable.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {timetable.map((course) => {
                    const colors = getCourseColor(course["학수번호"], timetable);
                    return (
                      <div
                        key={course["학수번호"]}
                        style={{ borderLeft: `4px solid ${colors.border}` }}
                        className="p-4 hover:bg-slate-50/50 transition-colors flex items-start justify-between gap-3 text-xs pl-3.5"
                      >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-slate-400 font-medium text-[10px] bg-slate-100 px-1.5 py-0.5 rounded">
                            {course["학수번호"]}
                          </span>
                          <span className="font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded text-[10px]">
                            {course["학점"]}학점
                          </span>
                          <span className="text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                            {course["이수구분"]}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-sm truncate">{course["교과목명"]}</h3>
                        <p className="text-slate-600 font-medium">{course["담당교수"] || "교수 미지정"} · {course["학년"]}학년</p>
                        <p className="text-[10px] text-slate-500">
                          ⏱️ {course["시간표(시간)"] || "시간 정보 없음"} ({course["시간표(교시)"] || "교시 정보 없음"})
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveCourse(course["학수번호"])}
                        className="text-[11px] font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition-colors cursor-pointer border border-rose-100 shrink-0"
                      >
                        삭제
                      </button>
                    </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-24 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                  <span className="text-3xl">📭</span>
                  <p className="font-medium text-xs">시간표에 추가된 강좌가 없습니다.</p>
                  <p className="text-[10px] text-slate-400 max-w-[200px] mx-auto leading-relaxed">
                    대시보드 홈에서 원하는 강좌의 [추가] 버튼을 클릭해 보세요.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right Side: Weekly Grid Timetable Visualization */}
        <section className="lg:col-span-7">
          <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                <span>📅</span> 시간표 그리드 시각화
              </h2>
              <p className="text-[11px] text-slate-500 mt-1">요일 및 교시 매핑을 기반으로 1교시부터 야간 교시까지 시각화합니다.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-200 text-[11px] text-slate-600">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200">
                    <th className="py-2.5 px-3 border border-slate-200 w-20 text-center">교시 / 시간</th>
                    {daysOfWeek.map(day => (
                      <th key={day} className="py-2.5 px-3 border border-slate-200 text-center w-36">{day}요일</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map(period => (
                    <tr key={period} className="hover:bg-slate-50/50">
                      <td className="py-3 px-2 border border-slate-200 text-center font-semibold bg-slate-50/60 text-slate-500">
                        <div>{period > 9 ? `야${period - 9}교시` : `${period}교시`}</div>
                        <div className="text-[9px] text-slate-400 font-mono mt-0.5">
                          {period + 8}:00 ~ {period + 8}:50
                        </div>
                      </td>
                      {daysOfWeek.map(day => {
                        const matchedCourse = timetableGrid[day]?.[period];
                        return (
                          <td
                            key={`${day}-${period}`}
                            className="p-1.5 border border-slate-200 text-center min-h-[55px] transition-colors"
                          >
                             {(() => {
                               if (!matchedCourse) return <span className="text-slate-300 text-[9px]">-</span>;
                               const colors = getCourseColor(matchedCourse["학수번호"], timetable);
                               return (
                                 <div
                                   style={{ backgroundColor: colors.bg, color: colors.text, borderColor: colors.border }}
                                   className="border p-2 rounded-lg text-left shadow-sm transition-all"
                                 >
                                   <div className="font-bold leading-tight truncate">{matchedCourse["교과목명"]}</div>
                                   <div className="text-[9px] opacity-80 mt-1 truncate">{matchedCourse["담당교수"] || "교수 미지정"}</div>
                                   <div className="text-[9px] opacity-95 font-semibold mt-0.5 truncate">📍 {matchedCourse["강의실"] || "강의실 미정"}</div>
                                 </div>
                               );
                             })()}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="h-14 border-t border-slate-200 bg-white px-4 lg:px-8 flex items-center justify-between text-xs text-slate-500 shrink-0 mt-auto">
        <div className="flex items-center gap-1">
          <span>제작자:</span>
          <span className="font-semibold text-slate-700">이다빈</span>
        </div>
      </footer>
    </div>
  );
}
