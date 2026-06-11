"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Inter } from "next/font/google";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const COLLEGE_MASCOTS: Record<string, string> = {
  "글로벌정경대학": "/college_global.png",
  "사회과학대학": "/college_social.png",
  "인문대학": "/college_humanities.png",
  "자연과학대학": "/college_science.png",
  "공과대학": "/college_engineering.png",
  "예술체육대학": "/college_arts.png",
  "생명과학기술대학": "/college_bio.png",
  "사범대학": "/college_education.png",
  "도시과학대학": "/college_urban.png",
  "정보기술대학": "/college_it.png",
  "경영대학": "/college_business.png",
  "동북아국제통상물류학부": "/college_northeast.png",
  "법학부": "/college_law.png",
  "융합자유전공대학": "/college_liberal.png",
};

// Define the College order matching 인천대학교대학순서.png
const COLLEGE_ORDER = [
  { name: "인천대학교 전체", dbName: "전체" },
  { name: "기초교육원", dbName: "기초교육원" },
  { name: "인문대학", dbName: "인문대학" },
  { name: "자연과학대학", dbName: "자연과학대학" },
  { name: "사회과학대학", dbName: "사회과학대학" },
  { name: "글로벌정경대학", dbName: "글로벌정경대학" },
  { name: "공과대학", dbName: "공과대학" },
  { name: "정보기술대학", dbName: "정보기술대학" },
  { name: "경영대학", dbName: "경영대학" },
  { name: "예술체육대학", dbName: "예술체육대학" },
  { name: "사범대학", dbName: "사범대학" },
  { name: "도시과학대학", dbName: "도시과학대학" },
  { name: "생명과학기술대학", dbName: "생명과학기술대학" },
  { name: "융합자유전공대학", dbName: "융합자유전공대학" },
  { name: "동북아국제통상물류학부", dbName: "단과대구분없음" },
  { name: "법학부", dbName: "단과대구분없음(법학)" }
];

// Predefined departments mapping to ensure clean hierarchy and fallback
const COLLEGE_DEPARTMENTS: Record<string, string[]> = {
  "인천대학교 전체": [],
  "인문대학": [ "국어국문학과", "영어영문학과", "독어독문학과", "불어불문학과", "일본지역문화학과", "중어중국학과" ],
  "자연과학대학": [ "수학과", "물리학과", "화학과", "패션산업학과", "해양학과" ],
  "사회과학대학": [ "문헌정보학과", "사회복지학과", "미디어커뮤니케이션학과", "창의인재개발학과" ],
  "글로벌정경대학": [ "행정학과", "정치외교학과", "경제학과", "경제학과(야)", "Global Trade & Service학부", "무역학부(야)", "소비자학과" ],
  "공과대학": [ "기계공학과", "전기공학과", "전자공학과", "전자공학부", "전자공학전공", "안전공학과", "반도체융합전공", "산업경영공학과", "신소재공학과", "바이오-로봇시스템공학과", "에너지화학공학과" ],
  "정보기술대학": [ "컴퓨터공학부", "정보통신공학과", "임베디드시스템공학과" ],
  "경영대학": [ "경영학부", "데이터과학과", "세무회계학과" ],
  "예술체육대학": [ "조형예술학부", "한국화전공", "서양화전공", "디자인학부", "스포츠과학부", "공연예술학과", "운동건강학부" ],
  "사범대학": [ "국어교육과", "영어교육과", "일어교육과", "수학교육과", "체육교육과", "유아교육과", "역사교육과", "윤리교육과" ],
  "도시과학대학": [ "도시행정학과", "도시환경공학부", "건설환경공학전공", "환경공학전공", "도시공학과", "도시건축학부", "건축공학전공", "도시건축학전공" ],
  "생명과학기술대학": [ "생명과학부", "생명과학전공", "분자의생명전공", "생명공학부", "생명공학전공", "나노바이오공학전공" ],
  "융합자유전공대학": [ "자유전공학부" ],
  "동북아국제통상물류학부": [ "동북아국제통상전공", "IBE전공", "스마트물류공학전공" ],
  "법학부": [ "법학부" ]
};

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
  소속?: string;
}

interface TooltipState {
  label: string;
  details: string[];
  x: number;
  y: number;
}

// Simple Custom Markdown Renderer
function SimpleMarkdown({ content }: { content: string }) {
  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-blue-900 font-bold">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const lines = content.split('\n');
  return (
    <div className="space-y-3 text-slate-700 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        
        if (trimmed === '---') {
          return <hr key={idx} className="border-slate-200 my-4" />;
        }
        if (trimmed.startsWith('# ')) {
          return <h1 key={idx} className="text-2xl font-bold text-slate-900 mt-6 mb-3 pb-2 border-b border-slate-200">{trimmed.substring(2)}</h1>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={idx} className="text-xl font-bold text-slate-900 mt-5 mb-2.5 pb-1 border-b border-slate-200/60">{trimmed.substring(3)}</h2>;
        }
        if (trimmed.startsWith('### ')) {
          return <h3 key={idx} className="text-lg font-bold text-slate-900 mt-4 mb-2">{trimmed.substring(4)}</h3>;
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <ul key={idx} className="list-disc pl-5 space-y-1">
              <li>{parseBold(trimmed.substring(2))}</li>
            </ul>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s(.*)/);
        if (numMatch) {
          return (
            <ol key={idx} className="list-decimal pl-5 space-y-1">
              <li>{parseBold(numMatch[2])}</li>
            </ol>
          );
        }

        if (trimmed === '') {
          return <div key={idx} className="h-2" />;
        }

        return <p key={idx}>{parseBold(line)}</p>;
      })}
    </div>
  );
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

export default function Home() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCollege, setSelectedCollege] = useState<string>("인천대학교 전체");
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Advanced Filtering States
  const [filterCredit, setFilterCredit] = useState<string>("All");
  const [filterClass, setFilterClass] = useState<string>("All");
  const [maxRateFilter, setMaxRateFilter] = useState<number>(100);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState<boolean>(false);
  const [isFilterPanelExpanded, setIsFilterPanelExpanded] = useState<boolean>(false);

  // Visualization custom styles state
  const [visualizationType, setVisualizationType] = useState<"bar" | "gauge">("bar");

  // Favorites/Bookmarked courses State (localStorage-persisted)
  const [favorites, setFavorites] = useState<Course[]>([]);
  // Timetable courses State (localStorage-persisted)
  const [timetable, setTimetable] = useState<Course[]>([]);

  // AI analysis states
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisReport, setAnalysisReport] = useState<string | null>(null);

  // Comparison states
  const [isCompareMode, setIsCompareMode] = useState<boolean>(false);
  const [selectedCompareDepts, setSelectedCompareDepts] = useState<string[]>([]);

  // Sorting state for college summary
  const [summarySortBy, setSummarySortBy] = useState<"collegeName" | "count" | "avgEnrolled" | "enrollRate">("count");
  const [summarySortOrder, setSummarySortOrder] = useState<"asc" | "desc">("desc");

  // Pagination state for detailed courses table
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 20;

  // Universal Tooltip State
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  // Total credits calculation
  const totalCredits = useMemo(() => {
    return timetable.reduce((acc, course) => {
      const credit = parseInt(course["학점"] || "0", 10);
      return acc + (isNaN(credit) ? 0 : credit);
    }, 0);
  }, [timetable]);

  // Fetch all courses & Load favorites from localStorage
  useEffect(() => {
    async function fetchAllCourses() {
      setLoading(true);
      try {
        const res = await fetch("/api/courses");
        if (!res.ok) {
          throw new Error(`Failed to fetch: ${res.statusText}`);
        }
        const data = await res.json();
        setCourses(data);

        // Supabase health check
        try {
          const healthRes = await fetch("/api/health");
          if (healthRes.ok) {
            const healthData = await healthRes.json();
            console.log("Supabase health:", healthData);
          }
        } catch (e) {
          console.error("Health fetch error:", e);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchAllCourses();

    const savedFavorites = localStorage.getItem("inu_favorites");
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        console.error("Failed to load favorites", e);
      }
    }

    const savedTimetable = localStorage.getItem("inu_timetable");
    if (savedTimetable) {
      try {
        setTimetable(JSON.parse(savedTimetable));
      } catch (e) {
        console.error("Failed to load timetable", e);
      }
    }
  }, []);

  // Toggle Favorite Handler
  const toggleFavorite = (course: Course) => {
    let updated;
    if (favorites.some((f) => f.학수번호 === course.학수번호)) {
      updated = favorites.filter((f) => f.학수번호 !== course.학수번호);
    } else {
      updated = [...favorites, course];
    }
    setFavorites(updated);
    localStorage.setItem("inu_favorites", JSON.stringify(updated));
  };

  // Toggle Timetable Handler
  const toggleTimetable = (course: Course) => {
    let updated;
    if (timetable.some((t) => t.학수번호 === course.학수번호)) {
      updated = timetable.filter((t) => t.학수번호 !== course.학수번호);
    } else {
      updated = [...timetable, course];
    }
    setTimetable(updated);
    localStorage.setItem("inu_timetable", JSON.stringify(updated));
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCollege, selectedDepartment, searchTerm, filterCredit, filterClass, maxRateFilter, showOnlyFavorites]);

  // Filtered courses based on selected College & Department & Advanced Filters
  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      // Match by "소속" column for 기초교육원 exclusively
      const courseCollege = course["대학(원)"];
      const courseBelong = course["소속"];
      
      let matchesCollege = true;
      if (selectedCollege !== "인천대학교 전체") {
        const collegeMeta = COLLEGE_ORDER.find((c) => c.name === selectedCollege);
        const dbCollegeName = collegeMeta?.dbName || selectedCollege;
        matchesCollege = selectedCollege === "기초교육원"
          ? (courseBelong === "기초교육원")
          : (courseCollege === dbCollegeName && courseBelong !== "기초교육원");
      }
      const matchesDept = selectedDepartment
        ? course["학과(부)"].trim().toLowerCase() === selectedDepartment.trim().toLowerCase()
        : true;

      const matchesSearch = searchTerm
        ? course["교과목명"].toLowerCase().includes(searchTerm.toLowerCase()) ||
          course["담당교수"].toLowerCase().includes(searchTerm.toLowerCase())
        : true;

      // Global search: ignore college and department filters when searching
      const finalMatchesCollege = searchTerm ? true : matchesCollege;
      const finalMatchesDept = searchTerm ? true : matchesDept;

      // Credit filter
      const matchesCredit = filterCredit === "All" ? true : course["학점"] === filterCredit;

      // Completion Classification filter
      const matchesClass = filterClass === "All" ? true : course["이수구분"] === filterClass;

      // Registration Rate Filter
      const enrolled = parseInt(course["수강"] || "0", 10);
      const capacity = parseInt(course["정원"] || "0", 10);
      const rate = capacity > 0 ? (enrolled / capacity) * 100 : 0;
      const matchesRate = maxRateFilter === 100 ? true : rate <= maxRateFilter;

      // Bookmarked filter
      const matchesFav = !showOnlyFavorites
        ? true
        : timetable.some((t) => t.학수번호 === course.학수번호);

      return finalMatchesCollege && finalMatchesDept && matchesSearch && matchesCredit && matchesClass && matchesRate && matchesFav;
    });
  }, [courses, selectedCollege, selectedDepartment, searchTerm, filterCredit, filterClass, maxRateFilter, showOnlyFavorites, timetable]);

  // Paginated Courses
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCourses.slice(start, start + itemsPerPage);
  }, [filteredCourses, currentPage]);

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

  // Comparison Statistics Memo
  const compareStats = useMemo(() => {
    if (!isCompareMode || selectedCompareDepts.length === 0) return [];

    const undergradColleges = COLLEGE_ORDER.map(col => col.dbName);

    return selectedCompareDepts.map((deptName) => {
      // Clean target search: filter out graduate courses to match single mode
      const deptCourses = courses.filter((c) => {
        const isUndergrad = undergradColleges.includes(c["대학(원)"]) || c["소속"] === "기초교육원";
        return isUndergrad && c["학과(부)"].trim().toLowerCase() === deptName.trim().toLowerCase();
      });
      
      let totalEnrolled = 0;
      let totalCapacity = 0;
      let foreignCount = 0;

      deptCourses.forEach((c) => {
        totalEnrolled += parseInt(c["수강"] || "0", 10);
        totalCapacity += parseInt(c["정원"] || "0", 10);
        if (c["원어강의"] === "Y") {
          foreignCount++;
        }
      });

      // Cap the enrollment rate at 100%
      const enrollRate = totalCapacity > 0 ? Math.min((totalEnrolled / totalCapacity) * 100, 100) : 0;
      const foreignRate = deptCourses.length > 0 ? (foreignCount / deptCourses.length) * 100 : 0;

      // Classifications
      const classMap: Record<string, number> = {};
      deptCourses.forEach((c) => {
        const cat = c["이수구분"] || "기타";
        classMap[cat] = (classMap[cat] || 0) + 1;
      });

      // Methods
      let offline = 0;
      let online = 0;
      let blended = 0;
      deptCourses.forEach((c) => {
        const method = c["수업방법"] || "";
        if (!method) offline++;
        else if (method.includes("온라인") && method.includes("오프라인")) blended++;
        else if (method.includes("온라인")) online++;
        else offline++;
      });
      const totalMethods = offline + online + blended;
      const methodRates = {
        offline: totalMethods > 0 ? (offline / totalMethods) * 100 : 0,
        online: totalMethods > 0 ? (online / totalMethods) * 100 : 0,
        blended: totalMethods > 0 ? (blended / totalMethods) * 100 : 0,
      };

      return {
        name: deptName,
        coursesCount: deptCourses.length,
        totalEnrolled,
        enrollRate,
        foreignRate,
        classMap,
        methodRates,
      };
    });
  }, [courses, isCompareMode, selectedCompareDepts]);

  // Metric 1: Basic counters
  const metrics = useMemo(() => {
    let totalCourses = filteredCourses.length;
    let totalEnrolled = 0;
    let totalCapacity = 0;
    let foreignLangCount = 0;

    filteredCourses.forEach((c) => {
      totalEnrolled += parseInt(c["수강"] || "0", 10);
      totalCapacity += parseInt(c["정원"] || "0", 10);
      if (c["원어강의"] === "Y") {
        foreignLangCount++;
      }
    });

    const averageEnrollmentRate = totalCapacity > 0 ? Math.min((totalEnrolled / totalCapacity) * 100, 100) : 0;
    const foreignLangRatio = totalCourses > 0 ? (foreignLangCount / totalCourses) * 100 : 0;

    return {
      totalCourses,
      totalEnrolled,
      averageEnrollmentRate,
      foreignLangRatio
    };
  }, [filteredCourses]);

  // Metric 2: 이수구분별 강좌수 & 평균 수강인원
  const classificationData = useMemo(() => {
    const dataMap: Record<string, { count: number; enrolled: number }> = {};
    filteredCourses.forEach((c) => {
      const cat = c["이수구분"] || "기타";
      if (!dataMap[cat]) {
        dataMap[cat] = { count: 0, enrolled: 0 };
      }
      dataMap[cat].count++;
      dataMap[cat].enrolled += parseInt(c["수강"] || "0", 10);
    });

    return Object.entries(dataMap).map(([label, val]) => ({
      label,
      count: val.count,
      avgEnrolled: val.count > 0 ? parseFloat((val.enrolled / val.count).toFixed(1)) : 0
    })).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [filteredCourses]);

  // Metric 3: 수업방법 유형 분포
  const instructionMethodData = useMemo(() => {
    let offline = 0;
    let online = 0;
    let blended = 0;

    filteredCourses.forEach((c) => {
      const method = c["수업방법"] || "";
      if (!method) {
        offline++;
      } else if (method.includes("온라인") && method.includes("오프라인")) {
        blended++;
      } else if (method.includes("온라인")) {
        online++;
      } else {
        offline++;
      }
    });

    const total = offline + online + blended;
    return [
      { label: "대면 (오프라인)", value: offline, percentage: total > 0 ? (offline / total) * 100 : 0, color: "bg-[#8FAADC] hover:bg-[#7A9ACF]" },
      { label: "비대면 (온라인)", value: online, percentage: total > 0 ? (online / total) * 100 : 0, color: "bg-[#A2C2EC] hover:bg-[#8BB2DF]" },
      { label: "블렌디드 (혼합)", value: blended, percentage: total > 0 ? (blended / total) * 100 : 0, color: "bg-[#FFE17D] hover:bg-[#FCD556]" }
    ];
  }, [filteredCourses]);

  // Metric 4: 학점 구성 비율
  const creditRatioData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    filteredCourses.forEach((c) => {
      const cr = c["학점"] ? `${c["학점"]}학점` : "기타";
      dataMap[cr] = (dataMap[cr] || 0) + 1;
    });

    const colors: Record<string, string> = {
      "3학점": "bg-[#8FAADC] hover:bg-[#7A9ACF]",
      "2학점": "bg-[#A2C2EC] hover:bg-[#8BB2DF]",
      "1학점": "bg-[#FFE17D] hover:bg-[#FCD556]",
    };
    const defaultColor = "bg-slate-400 hover:bg-slate-350";

    const total = filteredCourses.length;
    return Object.entries(dataMap).map(([label, value]) => ({
      label,
      value,
      percentage: total > 0 ? (value / total) * 100 : 0,
      color: colors[label] || defaultColor
    })).sort((a, b) => b.value - a.value);
  }, [filteredCourses]);

  // Aggregate creditRatioData for Donut Chart display (top 4 + "기타")
  const creditRatioChartData = useMemo(() => {
    const total = creditRatioData.reduce((sum, d) => sum + d.value, 0);
    if (creditRatioData.length <= 5) return creditRatioData;
    
    const top = creditRatioData.slice(0, 4);
    const otherValue = creditRatioData.slice(4).reduce((sum, d) => sum + d.value, 0);
    
    return [
      ...top,
      {
        label: "기타",
        value: otherValue,
        percentage: total > 0 ? (otherValue / total) * 100 : 0,
        color: "bg-slate-400 hover:bg-slate-350"
      }
    ];
  }, [creditRatioData]);

  // Metric 5: 요일별 수업 강좌 수
  const dayOfWeekData = useMemo(() => {
    const days = ["월", "화", "수", "목", "금"];
    const counts: Record<string, number> = { 월: 0, 화: 0, 수: 0, 목: 0, 금: 0 };

    filteredCourses.forEach((c) => {
      const timeStr = c["시간표(교시)"] || "";
      days.forEach((day) => {
        if (timeStr.includes(day)) {
          counts[day]++;
        }
      });
    });

    return days.map((day) => ({
      label: `${day}요일`,
      value: counts[day]
    }));
  }, [filteredCourses]);

  // Metric 6: 수업 시간별 강좌 수 (시간대별 정리, 3시간 간격)
  const timeSlotData = useMemo(() => {
    const counts = {
      slot1: 0, // 09:00 ~ 12:00 (1,2,3교시)
      slot2: 0, // 12:00 ~ 15:00 (4,5,6교시)
      slot3: 0, // 15:00 ~ 18:00 (7,8,9교시)
      slot4: 0  // 18:00 ~ 21:00 (10교시 이상)
    };

    filteredCourses.forEach((c) => {
      const timeStr = c["시간표(교시)"] || "";
      const cleanStr = timeStr.replace(/\s+/g, "");
      
      const regex = /(\d+)/g;
      let match;
      let hasSlot1 = false;
      let hasSlot2 = false;
      let hasSlot3 = false;
      let hasSlot4 = false;
      
      while ((match = regex.exec(cleanStr)) !== null) {
        const p = parseInt(match[1], 10);
        if (p >= 1 && p <= 3) {
          hasSlot1 = true;
        } else if (p >= 4 && p <= 6) {
          hasSlot2 = true;
        } else if (p >= 7 && p <= 9) {
          hasSlot3 = true;
        } else if (p >= 10) {
          hasSlot4 = true;
        }
      }
      
      if (hasSlot1) counts.slot1++;
      if (hasSlot2) counts.slot2++;
      if (hasSlot3) counts.slot3++;
      if (hasSlot4) counts.slot4++;
    });

    const data = [
      {
        label: "09:00 ~ 12:00",
        value: counts.slot1,
        gradient: "from-[#8FAADC] to-[#A2C2EC]",
        hoverGradient: "group-hover:from-[#7A9ACF] group-hover:to-[#8BB2DF]"
      },
      {
        label: "12:00 ~ 15:00",
        value: counts.slot2,
        gradient: "from-[#8FAADC] to-[#A2C2EC]",
        hoverGradient: "group-hover:from-[#7A9ACF] group-hover:to-[#8BB2DF]"
      },
      {
        label: "15:00 ~ 18:00",
        value: counts.slot3,
        gradient: "from-[#8FAADC] to-[#A2C2EC]",
        hoverGradient: "group-hover:from-[#7A9ACF] group-hover:to-[#8BB2DF]"
      },
      {
        label: "18:00 ~ 21:00",
        value: counts.slot4,
        gradient: "from-[#8FAADC] to-[#A2C2EC]",
        hoverGradient: "group-hover:from-[#7A9ACF] group-hover:to-[#8BB2DF]"
      }
    ];

    const maxValue = Math.max(...data.map(d => d.value), 1);
    return data.map(d => ({
      ...d,
      percentage: (d.value / maxValue) * 100
    }));
  }, [filteredCourses]);

  // Metric 7: 대학(원)별 강좌 분석 요약 (Summary Table data)
  const collegeSummaryData = useMemo(() => {
    const summary: Record<string, { count: number; enrolled: number; capacity: number }> = {};
    
    courses.forEach((c) => {
      let colName = "";
      if (c["소속"] === "기초교육원") {
        colName = "기초교육원";
      } else {
        const colDbName = c["대학(원)"];
        if (colDbName === "기초교육원") return;
        if (!colDbName) return;
        const matchedCollege = COLLEGE_ORDER.find((meta) => meta.dbName === colDbName);
        colName = matchedCollege ? matchedCollege.name : colDbName;
      }

      if (!summary[colName]) {
        summary[colName] = { count: 0, enrolled: 0, capacity: 0 };
      }
      summary[colName].count++;
      summary[colName].enrolled += parseInt(c["수강"] || "0", 10);
      summary[colName].capacity += parseInt(c["정원"] || "0", 10);
    });

    return COLLEGE_ORDER.filter((col) => col.name !== "인천대학교 전체").map((col) => {
      const data = summary[col.name] || { count: 0, enrolled: 0, capacity: 0 };
      return {
        collegeName: col.name,
        count: data.count,
        avgEnrolled: data.count > 0 ? parseFloat((data.enrolled / data.count).toFixed(1)) : 0,
        enrollRate: data.capacity > 0 ? Math.min(parseFloat(((data.enrolled / data.capacity) * 100).toFixed(1)), 100) : 0
      };
    });
  }, [courses]);

  // Sorted Summary Data
  const sortedCollegeSummaryData = useMemo(() => {
    return [...collegeSummaryData].sort((a, b) => {
      const valA = a[summarySortBy];
      const valB = b[summarySortBy];

      if (typeof valA === "string" && typeof valB === "string") {
        return summarySortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return summarySortOrder === "asc"
          ? (valA as number) - (valB as number)
          : (valB as number) - (valA as number);
      }
    });
  }, [collegeSummaryData, summarySortBy, summarySortOrder]);

  const handleSortSummary = (field: typeof summarySortBy) => {
    if (summarySortBy === field) {
      setSummarySortOrder(summarySortOrder === "asc" ? "desc" : "asc");
    } else {
      setSummarySortBy(field);
      setSummarySortOrder("desc");
    }
  };

  // Hover handlers for Tooltips
  const showTooltip = (e: React.MouseEvent, label: string, details: string[]) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const container = document.getElementById("main-container");
    const containerRect = container?.getBoundingClientRect();

    const x = rect.left - (containerRect?.left || 0) + rect.width / 2;
    const y = rect.top - (containerRect?.top || 0) - 10;

    setTooltip({
      label,
      details,
      x,
      y
    });
  };

  const hideTooltip = () => {
    setTooltip(null);
  };

  const handleSelectCollege = (collegeName: string) => {
    setSelectedCollege(collegeName);
    setSelectedDepartment(null);
  };

  const handleBreadcrumbHome = () => {
    setSelectedCollege("인천대학교 전체");
    setSelectedDepartment(null);
  };

  // AI analysis click handler
  const handleAiAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisReport(null);
    try {
      const targetName = selectedDepartment
        ? `${selectedCollege} - ${selectedDepartment}`
        : `${selectedCollege}`;

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetName,
          courses: filteredCourses,
          metrics,
          classificationData,
          instructionMethodData,
          creditRatioData,
          dayOfWeekData,
          timeSlotData
        }),
      });

      if (!response.ok) {
        throw new Error("AI analysis API request failed");
      }

      const data = await response.json();
      if (data.report) {
        setAnalysisReport(data.report);
      } else {
        alert("분석 리포트를 불러오지 못했습니다.");
      }
    } catch (err) {
      console.error(err);
      alert("AI 강의 분석 도중 오류가 발생했습니다. API 키 구성을 확인해 주세요.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Download markdown helper
  const downloadMarkdown = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const daysOfWeek = ["월", "화", "수", "목", "금"];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  return (
    <div id="main-container" className={`${inter.className} relative flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden`}>
      
      {/* Dynamic Hover Tooltip Box */}
      {tooltip && (
        <div
          style={{
            position: "absolute",
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform: "translate(-50%, -100%)",
            pointerEvents: "none",
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)"
          }}
          className="z-50 px-3.5 py-2.5 text-xs text-slate-700 min-w-[140px] transition-all duration-100 ease-out backdrop-blur-md"
        >
          <div style={{ fontWeight: "bold", color: "#1f2937" }} className="mb-1.5 pb-1 border-b border-slate-100 flex items-center justify-between">
            <span>{tooltip.label}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600"></span>
          </div>
          <div className="space-y-1">
            {tooltip.details.map((detail, idx) => (
              <p key={idx} className="text-slate-600 font-medium">{detail}</p>
            ))}
          </div>
        </div>
      )}

      {/* AI Analyzing Loading Overlay */}
      {isAnalyzing && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/70 backdrop-blur-md animate-fade-in">
          <div className="bg-white/95 border border-white/20 p-8 rounded-2xl flex flex-col items-center max-w-sm w-full shadow-2xl text-center relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Soft decorative glow */}
            <div className="absolute -top-12 -left-12 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl"></div>
            <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-indigo-500/20 rounded-full blur-2xl"></div>

            {/* Mascot Image Container with animated borders */}
            <div className="relative w-32 h-32 mb-6">
              {/* Spinning/pulsing loading ring */}
              <div className="absolute inset-0 rounded-full border-4 border-t-blue-600 border-r-indigo-500 border-b-purple-500 border-l-slate-200 animate-spin"></div>
              {/* Inner ring */}
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-blue-400/30 animate-spin animate-duration-[10s]"></div>
              
              <img
                src="/Mascot.jpg"
                alt="AI Mascot"
                className="absolute inset-3 w-[104px] h-[104px] rounded-full shadow-inner object-cover mix-blend-multiply animate-pulse"
              />
            </div>

            {/* Text & Loader info */}
            <h3 className="text-xl font-bold text-slate-800 mb-2 flex items-center justify-center gap-1.5">
              <span>🤖</span> AI 강의 분석 중
            </h3>
            <p className="text-sm text-slate-500 mb-6 font-medium">
              강의 데이터를 분석하고 보고서를 생성하고 있습니다.<br />잠시만 기다려 주세요.
            </p>

            {/* Progress dots bar */}
            <div className="flex gap-2 justify-center">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2.5 h-2.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2.5 h-2.5 bg-purple-500 rounded-full animate-bounce"></span>
            </div>
          </div>
        </div>
      )}

      {/* AI Analysis Overlay Modal */}
      {analysisReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <header className="p-5 border-b border-slate-200 flex justify-between items-center bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white">
              <div className="flex items-center gap-2">
                <span className="text-xl">✨</span>
                <h3 className="font-bold text-base">AI 강의 데이터 종합 분석 보고서</h3>
              </div>
              <button
                onClick={() => setAnalysisReport(null)}
                className="text-slate-200 hover:text-white p-1 text-lg font-bold transition-transform hover:scale-110"
              >
                ✕
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-6 lg:p-8 scrollbar-thin">
              <SimpleMarkdown content={analysisReport} />
            </div>

            <footer className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3 shrink-0">
              <button
                onClick={() => {
                  const label = selectedDepartment
                    ? `${selectedCollege}_${selectedDepartment}`
                    : `${selectedCollege}_전체`;
                  downloadMarkdown(analysisReport, `AI_강의_분석_보고서_${label}.md`);
                }}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white font-semibold rounded-lg text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md hover:scale-[1.03]"
              >
                📥 리포트 다운로드 (.md)
              </button>
              <button
                onClick={() => setAnalysisReport(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg text-xs transition-all cursor-pointer"
              >
                닫기
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Sidebar (Left) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-80 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 shrink-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-blue-900 to-blue-800 relative shadow-sm">
          <div
            onClick={handleBreadcrumbHome}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <img
              src="/logo.png"
              alt="INU Logo"
              className="w-20 h-20 rounded-full object-contain border-2 border-white/35 bg-white shadow-md transition-transform group-hover:scale-105"
            />
            <div>
              <h1 className="font-extrabold text-[19px] lg:text-[21px] text-white leading-tight tracking-wide group-hover:text-blue-100 transition-colors">
                Incheon National University
              </h1>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden text-slate-200 hover:text-white p-1"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-4 select-none scrollbar-thin">
          {/* Comparison Mode Toggle */}
          <div className="px-2 pb-1 border-b border-slate-100 mb-2">
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <span>📊</span> 학과 데이터 비교 모드
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsCompareMode(!isCompareMode);
                  setSelectedCompareDepts([]);
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isCompareMode ? "bg-[#8FAADC]" : "bg-slate-300"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isCompareMode ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
            {isCompareMode && (
              <div className="mt-2 text-[10px] text-slate-500 font-semibold px-1">
                비교할 학과를 최대 3개 선택하세요 ({selectedCompareDepts.length}/3)
              </div>
            )}
          </div>

          {/* AI Analysis trigger in Sidebar */}
          <div className="px-2 pb-2">
            <button
              onClick={handleAiAnalysis}
              disabled={isAnalyzing}
              className="w-full py-3 px-4 bg-[#EAF0F6] hover:bg-[#DBE5EF] text-[#4A6EAA] border border-[#B3C8E2] font-semibold rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>✨</span>
              {isAnalyzing ? "AI 강의 분석 중..." : "AI 강의 분석 리포트"}
            </button>
          </div>

          <div className="text-xs font-semibold text-slate-400 px-2 tracking-wider uppercase mb-2">
            대학 및 학과 구성
          </div>

          <div className="space-y-1">
            {COLLEGE_ORDER.map((college) => {
              const isCollegeSelected = !isCompareMode && selectedCollege === college.name && selectedDepartment === null;
              const hasSelectedChild = !isCompareMode && selectedCollege === college.name && selectedDepartment !== null;
              const departments = COLLEGE_DEPARTMENTS[college.name] || [];

              return (
                <div key={college.name} className="space-y-0.5">
                  <button
                    onClick={() => {
                      if (!isCompareMode) {
                        handleSelectCollege(college.name);
                        if (departments.length === 0) {
                          setIsSidebarOpen(false);
                        }
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg text-left transition-all ${
                      isCollegeSelected
                        ? "bg-blue-50 text-blue-700 font-bold border-l-4 border-blue-600 shadow-sm"
                        : hasSelectedChild
                        ? "bg-slate-50 text-blue-600 font-medium"
                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{college.name === "인천대학교 전체" ? "🏫" : "📚"}</span> {college.name}
                    </span>
                    <span className="text-xs text-slate-400 font-normal">
                      ({departments.length})
                    </span>
                  </button>

                  <div className="pl-6 space-y-0.5 border-l border-slate-200 ml-5">
                    {departments.map((dept) => {
                      const isDeptSelected = isCompareMode
                        ? selectedCompareDepts.includes(dept)
                        : (selectedCollege === college.name && selectedDepartment === dept);
                      
                      const handleDeptClick = () => {
                        if (isCompareMode) {
                          if (selectedCompareDepts.includes(dept)) {
                            setSelectedCompareDepts(selectedCompareDepts.filter(d => d !== dept));
                          } else {
                            if (selectedCompareDepts.length >= 3) {
                              alert("최대 3개 학과까지만 비교 가능합니다.");
                            } else {
                              setSelectedCompareDepts([...selectedCompareDepts, dept]);
                            }
                          }
                        } else {
                          setSelectedCollege(college.name);
                          setSelectedDepartment(dept);
                          setIsSidebarOpen(false); // Close sidebar on mobile
                        }
                      };

                      return (
                        <button
                          key={dept}
                          onClick={handleDeptClick}
                          className={`w-full flex items-center gap-2 px-3 py-1 text-xs text-left rounded-md transition-all ${
                            isDeptSelected
                              ? "text-[#5174B0] bg-blue-50/50 font-bold border-l-2 border-[#8FAADC] pl-2"
                              : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          <span className="text-[10px] text-slate-450 mr-0.5">
                            {isCompareMode ? (isDeptSelected ? "☑" : "☐") : "└─"}
                          </span>
                          <span className="truncate">{dept}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </nav>
      </aside>

      {/* Main Content Area (Right) */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header: Breadcrumbs & Search */}
        <header className="h-16 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 lg:px-8 flex items-center justify-between shrink-0 gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            {/* Hamburger Button for mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
            >
              ☰
            </button>
            <nav className="hidden sm:flex items-center space-x-2 text-sm text-slate-500 font-medium">
              <button
                onClick={handleBreadcrumbHome}
                className="hover:text-blue-700 transition-colors flex items-center gap-1.5"
              >
                <span>🏠</span> Home
              </button>
              {selectedCollege !== "인천대학교 전체" && (
                <>
                  <span className="text-slate-300">/</span>
                  <button
                    onClick={() => handleSelectCollege(selectedCollege)}
                    className={`hover:text-blue-700 transition-colors ${
                      selectedDepartment === null ? "text-slate-800 font-bold" : ""
                    }`}
                  >
                    {selectedCollege}
                  </button>
                </>
              )}
              {selectedDepartment && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="text-blue-600 font-bold">{selectedDepartment}</span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {/* Timetable filter toggle (emerald tint) */}
            <button
              onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition-all cursor-pointer ${
                showOnlyFavorites
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200"
              }`}
            >
              🗓️ 시간표 강좌만 보기 ({timetable.length})
            </button>

                <button
                  onClick={handleAiAnalysis}
                  disabled={isAnalyzing}
                  className="px-4 py-2 bg-[#EAF0F6] hover:bg-[#DBE5EF] text-[#4A6EAA] border border-[#B3C8E2] font-semibold rounded-lg text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed cursor-pointer shrink-0"
                >
                  <span>✨</span>
                  {isAnalyzing ? "AI 강의 분석 중..." : "AI 강의 분석 리포트"}
                </button>
                <button
                  onClick={() => router.push('/timetable')}
                  className="px-4 py-2 bg-[#FFF9E6] hover:bg-[#FFF1CC] text-[#B8860B] border border-[#FFE599] font-semibold rounded-lg text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 cursor-pointer"
                >
                  <span>🗓️</span> 시간표
                </button>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 text-xs">
                🔍
              </span>
              <input
                type="text"
                placeholder="과목명 또는 교수명 검색..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 w-44 sm:w-64 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-blue-600 text-slate-800 placeholder-slate-400 focus:bg-white transition-all"
              />
            </div>
          </div>
        </header>

        {/* Dashboard Panels */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 lg:space-y-8 scrollbar-thin">
          {isCompareMode ? (
            selectedCompareDepts.length < 2 ? (
              <div className="flex flex-col items-center justify-center h-[60vh] gap-4 bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                <div className="w-20 h-20 rounded-full bg-blue-50 flex items-center justify-center text-4xl animate-bounce">
                  📊
                </div>
                <h3 className="text-lg font-bold text-slate-800">학과 데이터 비교 모드</h3>
                <p className="text-sm text-slate-500 text-center max-w-sm">
                  왼쪽 사이드바에서 **비교할 학과를 2개 또는 3개 선택**해 주세요.<br />
                  선택한 학과들의 학사 통계를 나란히 비교해 드립니다.
                </p>
              </div>
            ) : (
              <div className="space-y-6 lg:space-y-8">
                {/* Header Board for Comparison */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 shrink-0 flex items-center justify-center overflow-hidden">
                      <img
                        src={COLLEGE_MASCOTS[selectedCollege] || "/Mascot.jpg"}
                        alt="INU Mascot"
                        className="w-full h-full object-contain mix-blend-multiply scale-[1.5]"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <h2 className="text-3xl lg:text-4xl font-bold text-slate-950 tracking-tight flex items-center gap-2">
                        <span>학과 데이터 비교 대시보드</span>
                      </h2>
                      <div className="flex flex-wrap gap-1.5 items-center mt-1">
                        {selectedCompareDepts.map((d) => (
                          <span key={d} className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#5174B0] border border-blue-100">
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsCompareMode(false);
                      setSelectedCompareDepts([]);
                    }}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-lg text-xs transition-all cursor-pointer"
                  >
                    비교 모드 종료
                  </button>
                </div>

                {/* Compare Stats Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {compareStats.map((stat, idx) => (
                    <div key={stat.name} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:border-slate-350 hover:scale-[1.01] transition-all">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                        <span className="font-bold text-sm text-slate-800 truncate">{stat.name}</span>
                        <span className="text-[10px] font-bold text-[#5174B0] px-2 py-0.5 bg-blue-50 rounded">
                          선택 {idx + 1}
                        </span>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">총 개설 강좌 수</span>
                          <span className="font-bold text-slate-800">{stat.coursesCount}개</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">총 수강 인원</span>
                          <span className="font-bold text-slate-800">{stat.totalEnrolled}명</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">평균 수강률</span>
                          <span className="font-bold text-emerald-600">{stat.enrollRate.toFixed(1)}%</span>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-medium">원어 강의 비율</span>
                          <span className="font-bold text-indigo-600">{stat.foreignRate.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Comparative Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                  {/* Chart 1: side-by-side bar chart of course count */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
                    <h4 className="text-sm font-semibold text-slate-800">학과별 개설 강좌 수 비교</h4>
                    <div className="space-y-5 pt-2">
                      {compareStats.map((stat) => {
                        const maxCount = Math.max(...compareStats.map(s => s.coursesCount));
                        const width = maxCount > 0 ? (stat.coursesCount / maxCount) * 100 : 0;
                        return (
                          <div key={stat.name} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold text-slate-600">
                              <span>{stat.name}</span>
                              <span>{stat.coursesCount}개</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${width}%` }}
                                className="h-full bg-[#8FAADC] hover:bg-[#7A9ACF] transition-all rounded-full"
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chart 2: side-by-side bar chart of enrollment rate */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
                    <h4 className="text-sm font-semibold text-slate-800">학과별 평균 수강률 비교</h4>
                    <div className="space-y-5 pt-2">
                      {compareStats.map((stat) => {
                        return (
                          <div key={stat.name} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold text-slate-600">
                              <span>{stat.name}</span>
                              <span className="text-emerald-600">{stat.enrollRate.toFixed(1)}%</span>
                            </div>
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${stat.enrollRate}%` }}
                                className="h-full bg-[#FFE17D] hover:bg-[#FCD556] transition-all rounded-full"
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Comparative Chart 2: Method Distribution comparisons side-by-side */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-semibold text-slate-800">수업 유형 분포 비교 (대면 vs 비대면 vs 블렌디드)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    {compareStats.map((stat) => {
                      const { offline, online, blended } = stat.methodRates;
                      return (
                        <div key={stat.name} className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                          <span className="text-xs font-bold text-slate-800 block text-center border-b border-slate-200 pb-2">{stat.name}</span>
                          <div className="space-y-3">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-500 font-medium">대면 (오프라인)</span>
                                <span className="font-bold text-slate-700">{offline.toFixed(1)}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div style={{ width: `${offline}%` }} className="h-full bg-[#8FAADC] rounded-full" />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-500 font-medium">비대면 (온라인)</span>
                                <span className="font-bold text-slate-700">{online.toFixed(1)}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div style={{ width: `${online}%` }} className="h-full bg-[#A2C2EC] rounded-full" />
                              </div>
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-slate-500 font-medium">블렌디드 (혼합)</span>
                                <span className="font-bold text-slate-700">{blended.toFixed(1)}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div style={{ width: `${blended}%` }} className="h-full bg-[#FFE17D] rounded-full" />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Comparative Chart 3: 이수구분 구성 비교 */}
                <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
                  <h4 className="text-sm font-semibold text-slate-800">이수구분 구성 비교 (개설 강좌 수)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                    {compareStats.map((stat) => {
                      const classes = ["전공핵심", "전공심화", "전공기초", "기초교양"];
                      const items = classes.map((cls) => ({
                        label: cls,
                        value: stat.classMap[cls] || 0,
                      }));
                      const maxVal = Math.max(...items.map(i => i.value), 1);

                      return (
                        <div key={stat.name} className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                          <span className="text-xs font-bold text-slate-800 block text-center border-b border-slate-200 pb-2">{stat.name}</span>
                          <div className="space-y-2.5">
                            {items.map((item) => {
                              const w = (item.value / maxVal) * 100;
                              return (
                                <div key={item.label} className="space-y-1">
                                  <div className="flex justify-between text-[11px]">
                                    <span className="text-slate-500 font-medium">{item.label}</span>
                                    <span className="font-bold text-slate-700">{item.value}개</span>
                                  </div>
                                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                      style={{ width: `${w}%` }}
                                      className="h-full bg-gradient-to-r from-[#8FAADC] to-[#A2C2EC] rounded-full"
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )
          ) : (
            <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-24 h-24 shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src={COLLEGE_MASCOTS[selectedCollege] || "/Mascot.jpg"}
                  alt="INU Mascot"
                  className="w-full h-full object-contain mix-blend-multiply scale-[1.5]"
                />
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-3xl lg:text-4xl font-bold text-slate-950 tracking-tight flex items-center gap-2">
                  <span>{selectedDepartment ? `${selectedCollege} - ${selectedDepartment}` : selectedCollege}</span>
                  {showOnlyFavorites && <span className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">시간표 필터 활성</span>}
                </h2>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFilterPanelExpanded(!isFilterPanelExpanded)}
                className={`px-3.5 py-2 border text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
                  isFilterPanelExpanded
                    ? "bg-[#DBE5EF] border-[#B3C8E2] text-[#4A6EAA]"
                    : "bg-white border-slate-250 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>⚙️</span>
                {isFilterPanelExpanded ? "필터 닫기" : "고급 필터 설정"}
              </button>

              <button
                onClick={handleAiAnalysis}
                disabled={isAnalyzing}
                className="px-4 py-2 bg-[#EAF0F6] hover:bg-[#DBE5EF] text-[#4A6EAA] border border-[#B3C8E2] font-semibold rounded-lg text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed cursor-pointer shrink-0"
              >
                <span>✨</span>
                {isAnalyzing ? "AI 강의 분석 중..." : "AI 강의 분석 리포트"}
                </button>
                <button
                  onClick={() => router.push('/timetable')}
                  className="px-4 py-2 bg-[#FFF9E6] hover:bg-[#FFF1CC] text-[#B8860B] border border-[#FFE599] font-semibold rounded-lg text-xs flex items-center gap-2 shadow-sm transition-all hover:scale-105 cursor-pointer"
                >
                  <span>🗓️</span> 시간표
                </button>
              </div>
          </div>

          {/* Advanced Multi-Filtering Expanded Panel */}
          {isFilterPanelExpanded && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-md space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <span>🛠️</span> 고급 수강 정보 필터 설정
                </h4>
                <button
                  onClick={() => {
                    setFilterCredit("All");
                    setFilterClass("All");
                    setMaxRateFilter(100);
                    setShowOnlyFavorites(false);
                  }}
                  className="text-[10px] text-blue-600 hover:text-blue-500 font-semibold"
                >
                  필터 초기화
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">이수 학점</label>
                  <select
                    value={filterCredit}
                    onChange={(e) => setFilterCredit(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
                  >
                    <option value="All">전체 학점</option>
                    <option value="3">3학점</option>
                    <option value="2">2학점</option>
                    <option value="1">1학점</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-500 uppercase">이수 구분</label>
                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="w-full text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-blue-600"
                  >
                    <option value="All">전체 구분</option>
                    <option value="전공핵심">전공핵심</option>
                    <option value="전공심화">전공심화</option>
                    <option value="전공기초">전공기초</option>
                    <option value="기초교양">기초교양</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-slate-500 uppercase">최대 수강률 제한</label>
                    <span className="text-xs font-mono font-bold text-blue-600">{maxRateFilter}% 이하</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={maxRateFilter}
                    onChange={(e) => setMaxRateFilter(parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>0%</span>
                    <span>50%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center h-96 gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8FAADC]"></div>
              <span className="text-sm text-slate-500">데이터를 집계 중입니다...</span>
            </div>
          ) : (
            <>
              {/* Stat Indicator Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
                {/* 1. 총 개설 강좌 수 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 border border-slate-100 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-50 rounded-lg text-lg">
                      📚
                    </div>
                    <span className="text-xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-xs font-bold mb-1">총 개설 강좌 수</h3>
                    <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.totalCourses.toLocaleString()}개</p>
                  </div>
                </motion.div>

                {/* 2. 총 수강 인원 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 border border-slate-100 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-amber-50 rounded-lg text-lg">
                      👥
                    </div>
                    <span className="text-xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-xs font-bold mb-1">총 수강 인원</h3>
                    <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.totalEnrolled.toLocaleString()}명</p>
                  </div>
                </motion.div>

                {/* 3. 평균 수강률 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 border border-slate-100 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-emerald-50 rounded-lg text-lg">
                      📈
                    </div>
                    <span className="text-xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-xs font-bold mb-1">평균 수강률</h3>
                    <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700">{metrics.averageEnrollmentRate.toFixed(1)}%</p>
                  </div>
                </motion.div>

                {/* 4. 원어 강의 비율 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl hover:scale-[1.01] transition-all duration-300 border border-slate-100 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-indigo-50 rounded-lg text-lg">
                      🌐
                    </div>
                    <span className="text-xl">📊</span>
                  </div>
                  <div>
                    <h3 className="text-slate-500 text-xs font-bold mb-1">원어 강의 비율</h3>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#5174B0]">{metrics.foreignLangRatio.toFixed(1)}%</p>
                  </div>
                </motion.div>
              </div>

              {/* Chart Grid Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* 1-1. 이수구분별 강좌 수 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4"
                >
                  <h4 className="text-sm font-semibold text-slate-800">이수구분별 강좌 수</h4>
                  <div className="space-y-4 pt-2">
                    {classificationData.length > 0 ? (
                      classificationData.map((d) => {
                        const maxCount = Math.max(...classificationData.map(c => c.count));
                        const countWidth = maxCount > 0 ? (d.count / maxCount) * 100 : 0;
                        return (
                          <div key={d.label} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold text-slate-600">
                              <span>{d.label}</span>
                              <span className="text-xs text-[#5174B0] font-bold">{d.count}개</span>
                            </div>
                            <div
                              onMouseEnter={(e) => showTooltip(e, d.label, [`개설 강좌 수: ${d.count}개`])}
                              onMouseLeave={hideTooltip}
                              className="group relative h-3 bg-slate-100 rounded-full overflow-hidden cursor-pointer"
                            >
                              <div
                                style={{ width: `${countWidth}%` }}
                                className="h-full bg-[#8FAADC] group-hover:bg-[#7A9ACF] transition-all rounded-full"
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-10 text-xs text-slate-500">데이터가 없습니다.</div>
                    )}
                  </div>
                </motion.div>

                {/* 1-2. 이수구분별 평균 수강인원 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.15 }}
                  className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4"
                >
                  <h4 className="text-sm font-semibold text-slate-800">이수구분별 평균 수강인원</h4>
                  <div className="space-y-4 pt-2">
                    {classificationData.length > 0 ? (
                      classificationData.map((d) => {
                        const maxAvg = Math.max(...classificationData.map(c => c.avgEnrolled));
                        const avgWidth = maxAvg > 0 ? (d.avgEnrolled / maxAvg) * 100 : 0;
                        return (
                          <div key={d.label} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold text-slate-600">
                              <span>{d.label}</span>
                              <span className="text-xs text-amber-600 font-bold">평균 {d.avgEnrolled}명</span>
                            </div>
                            <div
                              onMouseEnter={(e) => showTooltip(e, d.label, [`평균 수강인원: ${d.avgEnrolled}명`])}
                              onMouseLeave={hideTooltip}
                              className="group relative h-3 bg-slate-100 rounded-full overflow-hidden cursor-pointer"
                            >
                              <div
                                style={{ width: `${avgWidth}%` }}
                                className="h-full bg-[#FFE17D] group-hover:bg-[#FCD556] transition-all rounded-full"
                              ></div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-10 text-xs text-slate-500">데이터가 없습니다.</div>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Chart Grid Row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
                {/* Left Column: 수업방법 유형 분포 & 학점 구성 비율 AND 요일별 수업 강좌 수 */}
                <div className="space-y-6 flex flex-col justify-between">
                  {/* 2. 수업방법 유형 분포 & 학점 구성 비율 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6"
                  >
                    {/* Left: 수업방법 유형 */}
                    <div className="space-y-4 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-850 mb-3">수업방법 유형 분포</h4>
                        <div className="space-y-4 pt-2">
                          {instructionMethodData.map((d) => (
                            <div
                              key={d.label}
                              onMouseEnter={(e) => showTooltip(e, d.label, [`수업 수: ${d.value}개`, `비율: ${d.percentage.toFixed(1)}%`])}
                              onMouseLeave={hideTooltip}
                              className="space-y-1.5 cursor-pointer"
                            >
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500 font-medium">{d.label}</span>
                                <span className="text-slate-800 font-bold">{d.percentage.toFixed(1)}%</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  style={{ width: `${d.percentage}%` }}
                                  className={`h-full ${d.color} transition-all rounded-full`}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-4 justify-end text-[9px] sm:text-[10px] text-slate-400 border-t border-slate-100">
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#8FAADC]"></span>대면</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#A2C2EC]"></span>비대면</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#FFE17D]"></span>블렌디드</span>
                      </div>
                    </div>

                    {/* Right: 학점 구성 비율 */}
                    <div className="space-y-4 border-t md:border-t-0 md:border-l border-slate-250 md:pl-6 pt-4 md:pt-0 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-850 mb-3">학점 구성 비율</h4>
                        <div className="space-y-4 pt-2">
                          {creditRatioData.slice(0, 4).map((d) => (
                            <div
                              key={d.label}
                              onMouseEnter={(e) => showTooltip(e, d.label, [`개설 과목수: ${d.value}개`, `점유율: ${d.percentage.toFixed(1)}%`])}
                              onMouseLeave={hideTooltip}
                              className="space-y-1.5 cursor-pointer"
                            >
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500 font-medium">{d.label}</span>
                                <span className="text-slate-800 font-bold">{d.percentage.toFixed(1)}%</span>
                              </div>
                              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  style={{ width: `${d.percentage}%` }}
                                  className={`h-full ${d.color} transition-all rounded-full`}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-4 justify-end text-[9px] sm:text-[10px] text-slate-400 border-t border-slate-100">
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#8FAADC]"></span>3학점</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#A2C2EC]/80"></span>2학점</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-[#FFE17D]"></span>1학점</span>
                        <span className="flex items-center gap-1"><span className="w-2.5 h-2 rounded bg-slate-400"></span>기타</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* 4. 요일별 수업 강좌 수 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.25 }}
                    className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4"
                  >
                    <h4 className="text-sm font-semibold text-slate-850">요일별 수업 강좌 수</h4>
                    <div className="h-32 flex items-end justify-between px-2 pt-2">
                      {dayOfWeekData.map((d) => {
                        const maxValue = Math.max(...dayOfWeekData.map(w => w.value));
                        const barHeight = maxValue > 0 ? (d.value / maxValue) * 100 : 0;
                        
                        return (
                          <div key={d.label} className="flex flex-col items-center gap-1 flex-1 group">
                            {/* Column Bar */}
                            <div className="w-6 sm:w-8 md:w-10 bg-slate-100 rounded-t-lg h-20 flex items-end relative">
                              <div
                                onMouseEnter={(e) => showTooltip(e, d.label, [`개설 강좌 수: ${d.value}개`])}
                                onMouseLeave={hideTooltip}
                                style={{ height: `${barHeight}%` }}
                                className="w-full bg-gradient-to-t from-[#8FAADC] to-[#A2C2EC] group-hover:from-[#7A9ACF] group-hover:to-[#8BB2DF] rounded-t-lg transition-all cursor-pointer"
                              ></div>
                            </div>
                            <span className="text-[10px] text-slate-550 group-hover:text-slate-800 transition-colors font-semibold">
                              {d.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>

                {/* Right Column: 수업 시간대별 강좌 수 */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4 flex flex-col justify-between"
                >
                  <h4 className="text-sm font-semibold text-slate-850">수업 시간대별 강좌 수</h4>
                  <div className="h-44 flex items-end justify-around px-2 pt-4 flex-1">
                    {timeSlotData.map((d) => {
                      const maxValue = Math.max(...timeSlotData.map(w => w.value));
                      const barHeight = maxValue > 0 ? (d.value / maxValue) * 100 : 0;
                      
                      return (
                        <div key={d.label} className="flex flex-col items-center gap-2.5 group">
                          {/* Column Bar */}
                          <div className="w-10 sm:w-16 md:w-24 bg-slate-100 rounded-t-xl h-32 flex items-end relative">
                            <div
                              onMouseEnter={(e) => showTooltip(e, d.label, [`개설 강좌 수: ${d.value}개`])}
                              onMouseLeave={hideTooltip}
                              style={{ height: `${barHeight}%` }}
                              className={`w-full bg-gradient-to-t ${d.gradient} ${d.hoverGradient} rounded-t-xl transition-all cursor-pointer`}
                            ></div>
                          </div>
                          <span className="text-[10px] sm:text-xs text-slate-550 group-hover:text-slate-800 transition-colors font-semibold">
                            {d.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              </div>

              {/* Timetable Weekly Visual Grid Section */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 lg:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                      <span>📅</span> 주간 시간표 시각화
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-1">상세 강좌 정보에서 시간표 추가 버튼을 눌러 선택한 강좌가 시간표 그리드에 자동 매핑됩니다.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="text-[10px] bg-slate-100 border border-slate-200 text-slate-600 py-1 px-2.5 rounded-full font-medium">
                      등록된 시간표 강좌: <span className="text-emerald-600 font-bold">{timetable.length}개</span>
                    </div>
                    <div className="text-[10px] bg-emerald-50 border border-emerald-250 text-emerald-700 py-1 px-2.5 rounded-full font-bold">
                      총 신청 학점: <span className="text-emerald-650 font-bold">{totalCredits}학점</span>
                    </div>
                  </div>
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
                                className={`p-1.5 border border-slate-200 text-center min-h-[50px] transition-colors ${
                                  matchedCourse ? "bg-blue-50/40 border-blue-200/50" : "bg-white"
                                }`}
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

              {/* 대학(원)별 강좌 분석 요약 테이블 */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm space-y-4">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-white">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">대학(원)별 강좌 분석 요약</h4>
                    <p className="text-xs text-slate-500 mt-1">각 대학별 주요 학사 통계를 비교하고, 클릭 시 해당 대학의 대시보드로 이동합니다.</p>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200 select-none">
                        <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors" onClick={() => handleSortSummary("collegeName")}>
                          대학명 {summarySortBy === "collegeName" ? (summarySortOrder === "asc" ? "▲" : "▼") : ""}
                        </th>
                        <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors text-right" onClick={() => handleSortSummary("count")}>
                          강좌수 {summarySortBy === "count" ? (summarySortOrder === "asc" ? "▲" : "▼") : ""}
                        </th>
                        <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors text-right" onClick={() => handleSortSummary("avgEnrolled")}>
                          평균 수강인원 {summarySortBy === "avgEnrolled" ? (summarySortOrder === "asc" ? "▲" : "▼") : ""}
                        </th>
                        <th className="py-3.5 px-6 cursor-pointer hover:bg-slate-200 hover:text-slate-800 transition-colors text-right" onClick={() => handleSortSummary("enrollRate")}>
                          평균 수강률 {summarySortBy === "enrollRate" ? (summarySortOrder === "asc" ? "▲" : "▼") : ""}
                        </th>
                        <th className="py-3.5 px-6 text-center">동작</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {sortedCollegeSummaryData.map((col) => (
                        <tr
                          key={col.collegeName}
                          className="hover:bg-slate-50/60 transition-colors text-slate-700"
                        >
                          <td className="py-3.5 px-6 font-semibold text-slate-900">{col.collegeName}</td>
                          <td className="py-3.5 px-6 text-right font-mono">{col.count}개</td>
                          <td className="py-3.5 px-6 text-right font-mono">{col.avgEnrolled}명</td>
                          <td className="py-3.5 px-6 text-right font-mono text-blue-700 font-bold">{col.enrollRate}%</td>
                          <td className="py-3.5 px-6 text-center">
                            <button
                              onClick={() => handleSelectCollege(col.collegeName)}
                              className="px-2.5 py-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-650 hover:text-white rounded transition-colors cursor-pointer"
                            >
                              대시보드 보기
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Detailed Course Info Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center bg-white gap-2">
                  <h4 className="text-sm font-semibold text-slate-900 font-bold">상세 강좌 정보 (전체 {filteredCourses.length}개)</h4>
                  <span className="text-xs text-slate-500">
                    요일/시간대 정보 및 정원 대비 수강 비중을 비교해 보세요.
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                        <th className="py-3.5 px-4 text-center">시간표</th>
                        <th className="py-3.5 px-6">학수번호</th>
                        <th className="py-3.5 px-4">교과목명</th>
                        <th className="py-3.5 px-4">담당교수</th>
                        <th className="py-3.5 px-4">이수구분</th>
                        <th className="py-3.5 px-4 text-center">학년</th>
                        <th className="py-3.5 px-4 text-center">학점</th>
                        <th className="py-3.5 px-4 text-center">수강생/정원</th>
                        <th className="py-3.5 px-4 text-center">수강률</th>
                        <th className="py-3.5 px-6">강의실/시간</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedCourses.length > 0 ? (
                        paginatedCourses.map((course) => {
                          const enrolled = parseInt(course["수강"] || "0", 10);
                          const capacity = parseInt(course["정원"] || "0", 10);
                          const isFull = enrolled >= capacity && capacity > 0;
                          const rate = capacity > 0 ? Math.min((enrolled / capacity) * 100, 100).toFixed(1) : "0.0";
                           const isAddedToTimetable = timetable.some((t) => t.학수번호 === course.학수번호);

                           return (
                             <tr key={course["학수번호"]} className="hover:bg-slate-50/60 transition-colors text-slate-700">
                               <td className="py-3.5 px-4 text-center">
                                 <button
                                   onClick={() => toggleTimetable(course)}
                                   className={`text-xs font-semibold px-2 py-1 rounded transition-colors ${
                                     isAddedToTimetable
                                       ? "bg-emerald-500 text-white hover:bg-emerald-600"
                                       : "bg-slate-150 text-slate-700 hover:bg-slate-200"
                                   }`}
                                   style={{ border: "1px solid transparent" }}
                                 >
                                   {isAddedToTimetable ? "추가됨" : "추가"}
                                 </button>
                               </td>
                              <td className="py-3.5 px-6 font-mono text-slate-500">{course["학수번호"]}</td>
                              <td className="py-3.5 px-4 font-semibold text-slate-900">{course["교과목명"]}</td>
                              <td className="py-3.5 px-4">{course["담당교수"] || "-"}</td>
                              <td className="py-3.5 px-4">
                                <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-600 font-medium">
                                  {course["이수구분"]}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center">{course["학년"]}</td>
                              <td className="py-3.5 px-4 text-center font-bold text-blue-700">{course["학점"]}</td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={isFull ? "text-rose-500 font-bold" : "text-slate-700"}>
                                  {enrolled}/{capacity}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-bold text-emerald-600">
                                {rate}%
                              </td>
                              <td className="py-3.5 px-6 text-[10px] text-slate-500 max-w-xs truncate">
                                <div>{course["강의실"] || "-"}</div>
                                <div className="text-slate-400 truncate">{course["시간표(시간)"] || "-"}</div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={10} className="py-12 text-center text-slate-400 bg-white">
                            조회 조건에 맞는 강좌 정보가 없습니다.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between flex-wrap gap-4">
                    <div className="text-xs text-slate-500">
                      전체 {filteredCourses.length}개 강좌 중 {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredCourses.length)} 표시
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        className="px-3 py-1.5 rounded bg-white border border-slate-200 text-xs font-semibold hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition-all"
                      >
                        이전
                      </button>
                      
                      {/* Render a sliding window of page numbers */}
                      {(() => {
                        const pages = [];
                        const startPage = Math.max(1, currentPage - 2);
                        const endPage = Math.min(totalPages, startPage + 4);
                        const adjustedStart = Math.max(1, endPage - 4);
                        
                        for (let i = adjustedStart; i <= endPage; i++) {
                          pages.push(
                            <button
                              key={i}
                              onClick={() => setCurrentPage(i)}
                              className={`w-8 h-8 rounded text-xs font-semibold transition-all ${
                                currentPage === i
                                  ? "bg-blue-600 text-white font-bold"
                                  : "bg-white border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                              }`}
                            >
                              {i}
                            </button>
                          );
                        }
                        return pages;
                      })()}

                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        className="px-3 py-1.5 rounded bg-white border border-slate-200 text-xs font-semibold hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white disabled:cursor-not-allowed transition-all"
                      >
                        다음
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
          </>
        )}
      </div>

        {/* Footer (Bottom) */}
        <footer className="h-14 border-t border-slate-200 bg-white px-4 lg:px-8 flex items-center justify-between text-xs text-slate-500 shrink-0 gap-4 shadow-sm">
          <div className="flex items-center gap-1">
            <span>제작자:</span>
            <span className="font-semibold text-slate-700">이다빈</span>
          </div>

          <div className="hidden sm:flex space-x-6">
            <a
              href="https://www.inu.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors"
            >
              인천대학교 홈페이지
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="https://portal.inu.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors"
            >
              INU 포털
            </a>
            <span className="text-slate-300">|</span>
            <a
              href="https://cyber.inu.ac.kr"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors"
            >
              이러닝
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
