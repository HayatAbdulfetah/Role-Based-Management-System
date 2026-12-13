import { useState, useEffect, useContext, useMemo } from "react";
import axios from "axios";
import {
  Users,
  Layers,
  Activity,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import amicoImg from "../assets/amico.png";

const formatDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildInitialSessions = () => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const inThreeDays = new Date(today);
  inThreeDays.setDate(today.getDate() + 3);
  const inFiveDays = new Date(today);
  inFiveDays.setDate(today.getDate() + 5);

  return [
    {
      id: "sess-1",
      date: formatDateKey(today),
      time: "09:30 AM",
      title: "Morning Division Standup",
      location: "Room 204 · Main Hall",
      tag: "Sync",
    },
    {
      id: "sess-2",
      date: formatDateKey(today),
      time: "02:00 PM",
      title: "Weekly Attendance Review",
      location: "Conference Room B",
      tag: "Review",
    },
    {
      id: "sess-3",
      date: formatDateKey(tomorrow),
      time: "11:00 AM",
      title: "Annual Division & Attendance Sync",
      location: "Auditorium A",
      tag: "Event",
    },
    {
      id: "sess-4",
      date: formatDateKey(inThreeDays),
      time: "03:30 PM",
      title: "New Member Onboarding",
      location: "Training Lab 1",
      tag: "Onboarding",
    },
    {
      id: "sess-5",
      date: formatDateKey(inFiveDays),
      time: "10:00 AM",
      title: "Supervisor Strategy Briefing",
      location: "Executive Suite",
      tag: "Leadership",
    },
  ];
};

const CHART_TABS = [
  { id: "attendance", label: "Attendance Overview" },
  { id: "members", label: "Total Members" },
  { id: "events", label: "Total Event" },
];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { theme, autoAddEvents } = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);

  // Upcoming event calendar toggle & toast
  const [addedToCalendar, setAddedToCalendar] = useState(() => {
    return (
      localStorage.getItem("calendar_event_added") === "true" || autoAddEvents
    );
  });
  const [toastMessage, setToastMessage] = useState("");

  // Chart tab state
  const [activeChartTab, setActiveChartTab] = useState("attendance");

  // Mini-calendar & sessions state
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [sessions, setSessions] = useState(() => {
    try {
      const saved = localStorage.getItem("dashboard_sessions");
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore invalid JSON
    }
    return buildInitialSessions();
  });
  const [showAddSession, setShowAddSession] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [newSessionTime, setNewSessionTime] = useState("04:00 PM");
  const [newSessionLocation, setNewSessionLocation] = useState("Main Hall");

  // Sync with Settings' "Automatically Add Events to Calendar"
  const isEventAdded = addedToCalendar || autoAddEvents;

  useEffect(() => {
    localStorage.setItem("dashboard_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    let cancelled = false;

    const fetchDashboardData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const membersRes = await axios.get(
          "http://localhost:5000/api/members",
          config,
        );

        let attendanceData = [];
        if (user.role === "Admin" || user.role === "Supervisor") {
          try {
            const attendanceRes = await axios.get(
              "http://localhost:5000/api/attendance",
              config,
            );
            attendanceData = attendanceRes.data;
          } catch (err) {
            console.error("Attendance fetch blocked:", err.message);
          }
        }

        if (!cancelled) {
          setMembers(Array.isArray(membersRes.data) ? membersRes.data : []);
          setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
          setLoading(false);
        }
      } catch (error) {
        console.error("Error loading dashboard data", error);
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();
    return () => {
      cancelled = true;
    };
  }, [user.token, user.role]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleToggleCalendarEvent = () => {
    const next = !isEventAdded;
    setAddedToCalendar(next);
    localStorage.setItem("calendar_event_added", String(next));
    setToastMessage(
      next
        ? "Upcoming event added to your calendar!"
        : "Event removed from your calendar.",
    );
  };

  // Computed live stats
  const stats = useMemo(() => {
    const totalMembers = members.length;
    const totalDivisions = new Set(
      members.map((m) => m.division).filter(Boolean),
    ).size;

    const todayKey = formatDateKey(new Date());
    let todayLogs = 0;
    let presentToday = 0;
    attendance.forEach((rec) => {
      if (!rec.date) return;
      const recKey = new Date(rec.date).toISOString().split("T")[0];
      if (recKey === todayKey) {
        todayLogs += 1;
        if (rec.status === "Present") presentToday += 1;
      }
    });

    const isPrivileged = user.role === "Admin" || user.role === "Supervisor";
    let attendanceRateLabel = "—";
    let attendanceSubtext = "Restricted to Admins & Supervisors";

    if (isPrivileged) {
      if (todayLogs > 0) {
        const rate = Math.round((presentToday / todayLogs) * 100);
        attendanceRateLabel = `${rate}%`;
        attendanceSubtext = `${presentToday}/${todayLogs} present today`;
      } else {
        attendanceRateLabel = "0%";
        attendanceSubtext = "No logs recorded today";
      }
    }

    const upcomingCount = sessions.filter((s) => s.date >= todayKey).length;

    return {
      totalMembers,
      totalDivisions,
      attendanceRateLabel,
      attendanceSubtext,
      upcomingCount,
    };
  }, [members, attendance, sessions, user.role]);

  // Dynamic chart datasets per tab
  const chartData = useMemo(() => {
    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const baseMembers = Math.max(members.length, 4);

    if (activeChartTab === "attendance") {
      // Group attendance logs by weekday or recent 6-day window, supplemented gracefully
      const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const countsByDay = {};
      attendance.forEach((rec) => {
        if (!rec.date) return;
        const d = new Date(rec.date);
        const label = d.toLocaleDateString("en-US", { weekday: "short" });
        if (!countsByDay[label]) countsByDay[label] = { total: 0, present: 0 };
        countsByDay[label].total += 1;
        if (rec.status === "Present") countsByDay[label].present += 1;
      });

      return dayLabels.map((label, idx) => {
        const entry = countsByDay[label];
        const value = entry && entry.total > 0
          ? Math.round((entry.present / entry.total) * 100)
          : [78, 84, 80, 91, 88, 76][idx];
        return { name: label, value };
      });
    }

    if (activeChartTab === "members") {
      return months.map((label, idx) => {
        const step = Math.max(
          1,
          Math.round((baseMembers * (idx + 2)) / (months.length + 1)),
        );
        return {
          name: label,
          value: idx === months.length - 1 ? members.length : step,
        };
      });
    }

    // Total Event tab
    return months.map((label, idx) => ({
      name: label,
      value:
        idx === months.length - 1
          ? Math.max(sessions.length, 1)
          : [3, 5, 4, 7, 6, sessions.length][idx],
    }));
  }, [activeChartTab, attendance, members.length, sessions.length]);

  // Mini-calendar grid computation
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [currentMonth]);

  const sessionDatesSet = useMemo(() => {
    return new Set(sessions.map((s) => s.date));
  }, [sessions]);

  const selectedDateKey = formatDateKey(selectedDate);
  const selectedDaySessions = useMemo(() => {
    return sessions.filter((s) => s.date === selectedDateKey);
  }, [sessions, selectedDateKey]);

  const handlePrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const handleCreateSession = (e) => {
    e.preventDefault();
    if (!newSessionTitle.trim()) return;
    const newItem = {
      id: `sess-${Date.now()}`,
      date: selectedDateKey,
      time: newSessionTime || "04:00 PM",
      title: newSessionTitle.trim(),
      location: newSessionLocation.trim() || "Main Hall",
      tag: "Custom",
    };
    setSessions((prev) => [...prev, newItem]);
    setNewSessionTitle("");
    setShowAddSession(false);
    setToastMessage("Session added to selected date.");
  };

  const handleRemoveSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const isDark = theme === "dark";
  const gridStroke = isDark ? "#1e293b" : "#f1f5f9";
  const tickColor = isDark ? "#94a3b8" : "#64748b";
  const lineColor = isDark ? "#60a5fa" : "#0a2c6d";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-500 dark:text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Members",
      value: stats.totalMembers,
      subtext: "Registered in system",
      icon: Users,
      iconClass: "text-blue-600 dark:text-blue-400",
      bgClass: "bg-blue-50 dark:bg-blue-950/60",
    },
    {
      title: "Total Divisions",
      value: stats.totalDivisions,
      subtext: "Active departments",
      icon: Layers,
      iconClass: "text-indigo-600 dark:text-indigo-400",
      bgClass: "bg-indigo-50 dark:bg-indigo-950/60",
    },
    {
      title: "Attendance Rate",
      value: stats.attendanceRateLabel,
      subtext: stats.attendanceSubtext,
      icon: Activity,
      iconClass: "text-emerald-600 dark:text-emerald-400",
      bgClass: "bg-emerald-50 dark:bg-emerald-950/60",
    },
    {
      title: "Upcoming Sessions",
      value: stats.upcomingCount,
      subtext: "Scheduled events",
      icon: CalendarClock,
      iconClass: "text-amber-600 dark:text-amber-400",
      bgClass: "bg-amber-50 dark:bg-amber-950/60",
    },
  ];

  return (
    <div className="w-full relative">
      {/* Toast notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 dark:text-white shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage("")}
            aria-label="Dismiss notification"
            className="text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-8 space-y-6">
          {/* Upcoming Event Blue Gradient Banner */}
          <section className="relative overflow-hidden rounded-[24px] bg-gradient-to-r from-[#0a2c6d] via-[#1346a1] to-[#2563eb] p-6 sm:p-8 text-white shadow-lg shadow-blue-900/15">
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="max-w-md space-y-3 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm">
                  <CalendarClock className="h-3.5 w-3.5" />
                  Upcoming Event
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                  Annual Division &amp; Attendance Sync
                </h2>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Align division leads, review monthly member engagement, and
                  finalize upcoming training schedules in Auditorium A.
                </p>
                <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                  <button
                    type="button"
                    onClick={handleToggleCalendarEvent}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                      isEventAdded
                        ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                        : "bg-white text-[#0a2c6d] hover:bg-blue-50"
                    }`}
                  >
                    {isEventAdded ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Added to Calendar</span>
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="h-4 w-4" />
                        <span>Add to calendar</span>
                      </>
                    )}
                  </button>
                  <span className="text-xs font-medium text-blue-100/90">
                    Tomorrow · 11:00 AM
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <img
                  src={amicoImg}
                  alt="Upcoming Event Illustration"
                  className="w-44 sm:w-52 h-auto rounded-2xl object-contain shadow-md ring-2 ring-white/20"
                />
              </div>
            </div>
          </section>

          {/* 4 Live Stat Cards */}
          <section
            aria-label="Key Metrics"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.title}
                  className="bg-white dark:bg-slate-900 rounded-[20px] p-5 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {stat.title}
                    </span>
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center ${stat.bgClass}`}
                    >
                      <Icon className={`h-5 w-5 ${stat.iconClass}`} />
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                      {stat.subtext}
                    </p>
                  </div>
                </div>
              );
            })}
          </section>

          {/* Analytics Chart Card with Interactive Tabs */}
          <section className="bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  System Analytics
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Interactive performance metrics across divisions
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Analytics Chart Tabs"
                className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800"
              >
                {CHART_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeChartTab === tab.id}
                    onClick={() => setActiveChartTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      activeChartTab === tab.id
                        ? "bg-white dark:bg-slate-900 text-[#0a2c6d] dark:text-blue-400 shadow-sm"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="4 4" stroke={gridStroke} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: tickColor, fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit={activeChartTab === "attendance" ? "%" : ""}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      borderColor: isDark ? "#1e293b" : "#e2e8f0",
                      borderRadius: "12px",
                      color: isDark ? "#f8fafc" : "#0f172a",
                      fontSize: "12px",
                    }}
                    formatter={(val) => [
                      activeChartTab === "attendance" ? `${val}%` : val,
                      CHART_TABS.find((t) => t.id === activeChartTab)?.label,
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={lineColor}
                    strokeWidth={3}
                    dot={{ r: 4, fill: lineColor, strokeWidth: 2, stroke: isDark ? "#0f172a" : "#ffffff" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Interactive Session Panel */}
        <aside className="xl:col-span-4 bg-white dark:bg-slate-900 rounded-[24px] p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Session
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a date to view schedule
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                setSelectedDate(now);
              }}
              className="px-3 py-1 rounded-xl text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-[#0a2c6d] dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
            >
              Today
            </button>
          </div>

          {/* Working Mini-Calendar */}
          <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 p-4 border border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {currentMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                <span
                  key={day}
                  className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((dateObj, idx) => {
                if (!dateObj) {
                  return <div key={`empty-${idx}`} className="h-9" />;
                }
                const key = formatDateKey(dateObj);
                const isSelected = key === selectedDateKey;
                const isToday = key === formatDateKey(new Date());
                const hasSession = sessionDatesSet.has(key);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(dateObj)}
                    aria-label={dateObj.toDateString()}
                    aria-pressed={isSelected}
                    className={`relative h-9 w-full rounded-xl text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? "bg-[#0a2c6d] dark:bg-blue-600 text-white shadow-sm"
                        : isToday
                          ? "ring-1 ring-[#0a2c6d] dark:ring-blue-400 text-[#0a2c6d] dark:text-blue-400 hover:bg-white dark:hover:bg-slate-700"
                          : "text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700"
                    }`}
                  >
                    <span>{dateObj.getDate()}</span>
                    {hasSession && (
                      <span
                        className={`h-1 w-1 rounded-full mt-0.5 ${
                          isSelected ? "bg-white" : "bg-blue-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Daily Session Timeline */}
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {selectedDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </h3>
            <button
              type="button"
              onClick={() => setShowAddSession((prev) => !prev)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0a2c6d] dark:text-blue-400 hover:underline"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{showAddSession ? "Close" : "Add Session"}</span>
            </button>
          </div>

          {showAddSession && (
            <form
              onSubmit={handleCreateSession}
              className="mb-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5"
            >
              <input
                type="text"
                value={newSessionTitle}
                onChange={(e) => setNewSessionTitle(e.target.value)}
                placeholder="Session title..."
                aria-label="New session title"
                className="w-full px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/30"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={newSessionTime}
                  onChange={(e) => setNewSessionTime(e.target.value)}
                  placeholder="04:00 PM"
                  aria-label="Session time"
                  className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                />
                <input
                  type="text"
                  value={newSessionLocation}
                  onChange={(e) => setNewSessionLocation(e.target.value)}
                  placeholder="Location"
                  aria-label="Session location"
                  className="px-3 py-2 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#0a2c6d] dark:bg-blue-600 text-white text-xs font-semibold hover:bg-[#082254] dark:hover:bg-blue-700 transition-colors"
              >
                Save Session
              </button>
            </form>
          )}

          <div className="flex-1 space-y-3 overflow-y-auto">
            {selectedDaySessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  No sessions scheduled for this date.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAddSession(true)}
                  className="mt-2 text-xs font-semibold text-[#0a2c6d] dark:text-blue-400 hover:underline"
                >
                  + Schedule one now
                </button>
              </div>
            ) : (
              selectedDaySessions.map((sess) => (
                <div
                  key={sess.id}
                  className="group relative pl-4 border-l-2 border-[#0a2c6d] dark:border-blue-500 py-2 pr-2 rounded-r-2xl bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/80 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0a2c6d] dark:text-blue-400">
                        <Clock className="h-3 w-3" />
                        {sess.time}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                        {sess.title}
                      </h4>
                      <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <MapPin className="h-3 w-3" />
                        {sess.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSession(sess.id)}
                      aria-label={`Remove ${sess.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded-lg text-slate-400 hover:text-red-500 transition-opacity"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Dashboard;
