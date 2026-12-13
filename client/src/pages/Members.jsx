import { useState, useEffect, useContext, useMemo, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import axios from "axios";
import {
  Search,
  Plus,
  SlidersHorizontal,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import AddMemberModal from "../components/AddMemberModal";
import EditMemberModal from "../components/EditMemberModal";

const formatMemberId = (id) => {
  if (!id) return "#000000";
  return `#${id.slice(-6).toUpperCase()}`;
};

const Members = () => {
  const { user } = useContext(AuthContext);
  const { publicPhone } = useContext(ThemeContext);
  const outletContext = useOutletContext() || {};
  const globalSearch = outletContext.globalSearch || "";

  const [members, setMembers] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Modals (kept strictly as siblings)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberToDelete, setMemberToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Toolbar search, filter, sort, pagination state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOrder, setSortOrder] = useState("az"); // "az" | "za" | "newest"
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
    let cancelled = false;

    const loadData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const membersRes = await axios.get(
          "http://localhost:5000/api/members",
          config,
        );

        let attendanceData = [];
        if (user.role === "Admin" || user.role === "Supervisor") {
          try {
            const attRes = await axios.get(
              "http://localhost:5000/api/attendance",
              config,
            );
            attendanceData = attRes.data;
          } catch {
            // Silently ignore if attendance cannot be loaded
          }
        }

        if (!cancelled) {
          setMembers(Array.isArray(membersRes.data) ? membersRes.data : []);
          setAttendanceRecords(
            Array.isArray(attendanceData) ? attendanceData : [],
          );
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load members");
          setLoading(false);
        }
      }
    };

    loadData();
    return () => {
      cancelled = true;
    };
  }, [user.token, user.role, refreshKey]);

  const triggerRefresh = () => {
    setRefreshKey((k) => k + 1);
  };

  const handleConfirmDelete = async () => {
    if (!memberToDelete) return;
    setDeleting(true);
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.delete(
        `http://localhost:5000/api/members/${memberToDelete._id}`,
        config,
      );
      setMembers((prev) => prev.filter((m) => m._id !== memberToDelete._id));
      setMemberToDelete(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete member");
    } finally {
      setDeleting(false);
    }
  };

  // Compute attendance summary per member (only populated for Admin/Supervisor)
  const attendanceMap = useMemo(() => {
    const map = {};
    attendanceRecords.forEach((rec) => {
      const memberId =
        typeof rec.member === "object" && rec.member !== null
          ? rec.member._id
          : rec.member;
      if (!memberId) return;
      if (!map[memberId]) map[memberId] = { total: 0, present: 0 };
      map[memberId].total += 1;
      if (rec.status === "Present") map[memberId].present += 1;
    });
    return map;
  }, [attendanceRecords]);

  const divisions = useMemo(() => {
    const unique = Array.from(
      new Set(members.map((m) => m.division).filter(Boolean)),
    ).sort((a, b) => a.localeCompare(b));
    return ["All", ...unique];
  }, [members]);

  const effectiveQuery = (searchQuery || globalSearch).trim().toLowerCase();

  const filteredAndSortedMembers = useMemo(() => {
    const filtered = members.filter((member) => {
      const formattedId = formatMemberId(member._id).toLowerCase();
      const matchesSearch =
        !effectiveQuery ||
        member.fullName?.toLowerCase().includes(effectiveQuery) ||
        member.division?.toLowerCase().includes(effectiveQuery) ||
        member.email?.toLowerCase().includes(effectiveQuery) ||
        formattedId.includes(effectiveQuery) ||
        member._id?.toLowerCase().includes(effectiveQuery);

      const matchesDivision =
        divisionFilter === "All" || member.division === divisionFilter;
      const matchesStatus =
        statusFilter === "All" || member.status === statusFilter;

      return matchesSearch && matchesDivision && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === "az") {
        return (a.fullName || "").localeCompare(b.fullName || "");
      }
      if (sortOrder === "za") {
        return (b.fullName || "").localeCompare(a.fullName || "");
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [members, effectiveQuery, divisionFilter, statusFilter, sortOrder]);

  const totalRecords = filteredAndSortedMembers.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedMembers = useMemo(() => {
    const startIdx = (safePage - 1) * pageSize;
    return filteredAndSortedMembers.slice(startIdx, startIdx + pageSize);
  }, [filteredAndSortedMembers, safePage, pageSize]);

  const startRecord = totalRecords === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRecord = Math.min(safePage * pageSize, totalRecords);

  const canManage = user?.role === "Admin" || user?.role === "Supervisor";
  const canDelete = user?.role === "Admin";
  const hasActiveFilter =
    divisionFilter !== "All" || statusFilter !== "All" || sortOrder !== "az";

  const renderAttendanceBadge = (memberId) => {
    if (!canManage) {
      return (
        <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
          Member
        </span>
      );
    }

    const summary = attendanceMap[memberId];
    if (!summary || summary.total === 0) {
      return (
        <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
          No logs
        </span>
      );
    }

    const rate = Math.round((summary.present / summary.total) * 100);
    const badgeColor =
      rate >= 80
        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
        : rate >= 50
          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
          : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400";

    return (
      <span
        className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${badgeColor}`}
      >
        {rate}% ({summary.present}/{summary.total})
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-slate-500 dark:text-slate-400">
        Loading members...
      </div>
    );
  }

  return (
    <div className="w-full relative space-y-6">
      {/* Sibling Modals */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={triggerRefresh}
      />
      <EditMemberModal
        key={selectedMember?._id || "edit-empty"}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedMember(null);
        }}
        onSuccess={triggerRefresh}
        member={selectedMember}
      />

      {/* Delete Confirmation Modal */}
      {memberToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-member-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4"
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[24px] p-6 w-full max-w-sm shadow-2xl">
            <h3
              id="delete-member-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Delete Member
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Are you sure you want to remove{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {memberToDelete.fullName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-2xl text-sm">
          {error}
        </div>
      )}

      {/* Main Card Container */}
      <div className="bg-white dark:bg-slate-900 rounded-[24px] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Header & Working Toolbar */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              All Members
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Directory of organization members, divisions, and statuses
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Live Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search name, division, ID..."
                aria-label="Search members"
                className="w-full pl-10 pr-8 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/30 dark:focus:ring-blue-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear member search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filter & Sort Popover Button */}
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
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-40 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Filter &amp; Sort
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSortOrder("az");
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
                      htmlFor="members-sort"
                      className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
                    >
                      Sort By
                    </label>
                    <select
                      id="members-sort"
                      value={sortOrder}
                      onChange={(e) => {
                        setSortOrder(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="az">Name (A – Z)</option>
                      <option value="za">Name (Z – A)</option>
                      <option value="newest">Newest Added</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="members-division-filter"
                      className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
                    >
                      Division
                    </label>
                    <select
                      id="members-division-filter"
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
                      htmlFor="members-status-filter"
                      className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5"
                    >
                      Status
                    </label>
                    <select
                      id="members-status-filter"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full px-3 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                    >
                      <option value="All">All Statuses</option>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* + Add Member (Admin / Supervisor only) */}
            {canManage && (
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 bg-[#0a2c6d] hover:bg-[#082254] dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>Add Member</span>
              </button>
            )}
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
                  Attendance
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Year
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedMembers.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No members match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((member) => {
                  const memberYear =
                    member.year ||
                    (member.createdAt
                      ? new Date(member.createdAt).getFullYear()
                      : new Date().getFullYear());

                  return (
                    <tr
                      key={member._id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Member Name + Avatar */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-950 text-[#0a2c6d] dark:text-blue-300 flex items-center justify-center font-bold text-sm shrink-0">
                            {member.fullName?.charAt(0)?.toUpperCase() || "M"}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                              {member.fullName}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {publicPhone && member.phone
                                ? `${member.email} · ${member.phone}`
                                : member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Member ID */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-slate-600 dark:text-slate-300">
                        {formatMemberId(member._id)}
                      </td>

                      {/* Division */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {member.division}
                        </span>
                      </td>

                      {/* Attendance Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {renderAttendanceBadge(member._id)}
                      </td>

                      {/* Year */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">
                        {memberYear}
                      </td>

                      {/* Status Badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${
                            member.status === "Active"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                              : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400"
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>

                      {/* Action Icons */}
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {canManage ? (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedMember(member);
                                setIsEditModalOpen(true);
                              }}
                              aria-label={`Edit ${member.fullName}`}
                              className="p-2 rounded-xl text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setMemberToDelete(member)}
                                aria-label={`Delete ${member.fullName}`}
                                className="p-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">
                            View only
                          </span>
                        )}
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
              aria-label="Members rows per page"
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

export default Members;
