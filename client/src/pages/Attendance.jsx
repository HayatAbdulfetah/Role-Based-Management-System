import { useState, useEffect, useContext, useMemo, useRef } from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  Search,
  SlidersHorizontal,
  Save,
  Plus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import MarkAttendanceModal from "../components/MarkAttendanceModal";

const formatMemberId = (id) => {
  if (!id) return "#000000";
  return `#${id.slice(-6).toUpperCase()}`;
};

const getTodayKey = () => new Date().toISOString().split("T")[0];

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const outletContext = useOutletContext() || {};
  const globalSearch = outletContext.globalSearch || "";

  const [members, setMembers] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedDate, setSelectedDate] = useState(getTodayKey);
  const [draftStatuses, setDraftStatuses] = useState({}); // { [memberId]: "Present" | "Absent" | "Late" }
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Search, filter & pagination
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [divisionFilter, setDivisionFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const filterRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(""), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (user?.role !== "Admin" && user?.role !== "Supervisor") return;
    let cancelled = false;

    const loadAttendancePage = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const [membersRes, attRes] = await Promise.all([
          axios.get("http://localhost:5000/api/members", config),
          axios.get("http://localhost:5000/api/attendance", config),
        ]);

        if (!cancelled) {
          setMembers(Array.isArray(membersRes.data) ? membersRes.data : []);
          setAttendanceRecords(Array.isArray(attRes.data) ? attRes.data : []);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message || "Failed to load attendance data",
          );
          setLoading(false);
        }
      }
    };

    loadAttendancePage();
    return () => {
      cancelled = true;
    };
  }, [user?.token, user?.role, refreshKey]);

  // Map existing attendance records for selectedDate by memberId
  const existingByMember = useMemo(() => {
    const map = {};
    attendanceRecords.forEach((rec) => {
      if (!rec.date) return;
      const recDateKey = new Date(rec.date).toISOString().split("T")[0];
      if (recDateKey !== selectedDate) return;
      const memberId =
        typeof rec.member === "object" && rec.member !== null
          ? rec.member._id
          : rec.member;
      if (memberId) {
        map[memberId] = rec;
      }
    });
    return map;
  }, [attendanceRecords, selectedDate]);

  const divisions = useMemo(() => {
    const unique = Array.from(
      new Set(members.map((m) => m.division).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b));
    return ["All", ...unique];
  }, [members]);

  const effectiveQuery = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const formattedId = formatMemberId(member._id).toLowerCase();
      const matchesSearch =
        !effectiveQuery ||
        member.fullName?.toLowerCase().includes(effectiveQuery) ||
        member.division?.toLowerCase().includes(effectiveQuery) ||
        formattedId.includes(effectiveQuery) ||
        member._id?.toLowerCase().includes(effectiveQuery);

      const matchesDivision =
        divisionFilter === "All" || member.division === divisionFilter;

      const currentStatus =
        draftStatuses[member._id] ??
        existingByMember[member._id]?.status ??
        "Unmarked";

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Excused" && currentStatus === "Late") ||
        currentStatus === statusFilter;

      return matchesSearch && matchesDivision && matchesStatus;
    });
  }, [
    members,
    effectiveQuery,
    divisionFilter,
    statusFilter,
    draftStatuses,
    existingByMember,
  ]);

  const totalRecords = filteredMembers.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMembers = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredMembers.slice(startIdx, startIdx + pageSize);
  }, [filteredMembers, safePage, pageSize]);

  const startRecord = totalRecords === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRecord = Math.min(safePage * pageSize, totalRecords);

  const pendingChangesCount = useMemo(() => {
    return Object.entries(draftStatuses).filter(([memberId, nextStatus]) => {
      const persisted = existingByMember[memberId]?.status;
      return nextStatus && nextStatus !== persisted;
    }).length;
  }, [draftStatuses, existingByMember]);

  // Guard User role out of Attendance page
  if (user?.role !== "Admin" && user?.role !== "Supervisor") {
    return <Navigate to="/" replace />;
  }

  const handleSelectStatus = (memberId, statusValue) => {
    setDraftStatuses((prev) => ({
      ...prev,
      [memberId]: statusValue,
    }));
  };

  const handleSaveAttendance = async () => {
    const entries = Object.entries(draftStatuses).filter(
      ([memberId, statusValue]) => {
        const existing = existingByMember[memberId];
        return statusValue && (!existing || existing.status !== statusValue);
      },
    );

    if (entries.length === 0) {
      setToastMessage("No pending attendance changes to save.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      };

      await Promise.all(
        entries.map(([memberId, statusValue]) => {
          const existing = existingByMember[memberId];
          if (existing) {
            return axios.put(
              `http://localhost:5000/api/attendance/${existing._id}`,
              { status: statusValue, date: selectedDate, member: memberId },
              config,
            );
          }
          // POST expects { member, date, status }
          return axios.post(
            "http://localhost:5000/api/attendance",
            {
              member: memberId,
              date: selectedDate,
              status: statusValue,
            },
            config,
          );
        }),
      );

      setDraftStatuses({});
      setRefreshKey((k) => k + 1);
      setToastMessage(`Saved attendance for ${entries.length} member(s).`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to save attendance changes",
      );
    } finally {
      setSaving(false);
    }
  };

  const hasActiveFilter = divisionFilter !== "All" || statusFilter !== "All";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-500 dark:text-slate-400">
        Loading attendance...
      </div>
    );
  }

  return (
    <div className="w-full relative space-y-6">
      <MarkAttendanceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          setRefreshKey((k) => k + 1);
          setToastMessage("Attendance record saved.");
        }}
      />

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
            aria-label="Dismiss toast"
            className="text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-2xl text-sm">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-[24px] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Toolbar */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Attendance Tracking
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Toggle Present, Absent, or Excused (Heads Up) and save for{" "}
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {selectedDate}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search member or ID..."
                aria-label="Search attendance members"
                className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/30 dark:focus:ring-blue-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Date Selector */}
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setDraftStatuses({});
                setCurrentPage(1);
              }}
              aria-label="Select attendance date"
              className="px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/30"
            />

            {/* Filter Button */}
            <div ref={filterRef} className="relative">
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                aria-expanded={filterOpen}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  hasActiveFilter
                    ? "bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-[#0a2c6d] dark:text-blue-400"
                    : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>Filter</span>
              </button>

              {filterOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-40 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Filter Attendance
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDivisionFilter("All");
                        setStatusFilter("All");
                        setCurrentPage(1);
                      }}
                      className="text-xs font-semibold text-[#0a2c6d] dark:text-blue-400 hover:underline"
                    >
                      Reset
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="att-division-filter"
                      className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
                    >
                      Division
                    </label>
                    <select
                      id="att-division-filter"
                      value={divisionFilter}
                      onChange={(e) => {
                        setDivisionFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                    >
                      {divisions.map((div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="att-status-filter"
                      className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
                    >
                      Status
                    </label>
                    <select
                      id="att-status-filter"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Excused">Excused (Heads Up)</option>
                      <option value="Unmarked">Unmarked</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Save Inline Changes Button */}
            <button
              type="button"
              onClick={handleSaveAttendance}
              disabled={saving}
              className="inline-flex items-center gap-2 bg-[#0a2c6d] hover:bg-[#082254] dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>
                {saving
                  ? "Saving..."
                  : pendingChangesCount > 0
                    ? `Save (${pendingChangesCount})`
                    : "Save"}
              </span>
            </button>

            {/* Quick Modal Trigger */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border border-[#0a2c6d]/20 dark:border-blue-500/40 bg-blue-50/70 dark:bg-blue-950/40 text-[#0a2c6d] dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Mark Attendance</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Member Name
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Member ID
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Division
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                  Heads Up
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No members found for attendance tracking.
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((member) => {
                  const existingRecord = existingByMember[member._id];
                  const activeStatus =
                    draftStatuses[member._id] ?? existingRecord?.status ?? null;
                  const isDirty =
                    draftStatuses[member._id] &&
                    draftStatuses[member._id] !== existingRecord?.status;

                  return (
                    <tr
                      key={member._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0a2c6d] dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0">
                            {member.fullName?.charAt(0)?.toUpperCase() || "M"}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                              <span>{member.fullName}</span>
                              {isDirty && (
                                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                                  Unsaved
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-slate-600 dark:text-slate-300">
                        {formatMemberId(member._id)}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {member.division}
                        </span>
                      </td>

                      {/* Interactive Present / Absent Pills */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleSelectStatus(member._id, "Present")
                            }
                            aria-pressed={activeStatus === "Present"}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              activeStatus === "Present"
                                ? "bg-emerald-500 text-white shadow-sm ring-2 ring-emerald-500/30"
                                : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                            }`}
                          >
                            Present
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleSelectStatus(member._id, "Absent")
                            }
                            aria-pressed={activeStatus === "Absent"}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                              activeStatus === "Absent"
                                ? "bg-red-500 text-white shadow-sm ring-2 ring-red-500/30"
                                : "bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50"
                            }`}
                          >
                            Absent
                          </button>
                        </div>
                      </td>

                      {/* Excused / Heads Up Button (stored as 'Late' in Mongoose enum) */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => handleSelectStatus(member._id, "Late")}
                          aria-pressed={activeStatus === "Late"}
                          title="Mark as Excused / Heads Up"
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                            activeStatus === "Late"
                              ? "bg-amber-500 text-white shadow-sm ring-2 ring-amber-500/30"
                              : "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                          }`}
                        >
                          Excused
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Working Pagination Footer */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span>Showing</span>
            <select
              aria-label="Attendance rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
            </select>
            <span>
              {startRecord} to {endRecord} out of {totalRecords} records
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                aria-label={`Page ${page}`}
                aria-current={safePage === page ? "page" : undefined}
                className={`h-9 min-w-[36px] px-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  safePage === page
                    ? "bg-[#0a2c6d] dark:bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
