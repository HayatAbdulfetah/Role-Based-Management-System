import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const MarkAttendanceModal = ({ isOpen, onClose, onSuccess }) => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    member: "",
    date: new Date().toISOString().split("T")[0],
    status: "Present",
  });

  const [members, setMembers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const fetchMembers = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const response = await axios.get(
          "http://localhost:5000/api/members",
          config,
        );
        if (!cancelled) {
          setMembers(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (!cancelled) {
          setError("Failed to load members list");
        }
      }
    };

    fetchMembers();
    return () => {
      cancelled = true;
    };
  }, [isOpen, user.token]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!formData.member) {
      setError("Please select a member");
      setLoading(false);
      return;
    }

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      };

      // Backend expects { member, date, status }
      await axios.post(
        "http://localhost:5000/api/attendance",
        {
          member: formData.member,
          date: formData.date,
          status: formData.status,
        },
        config,
      );

      setLoading(false);
      setFormData((prev) => ({ ...prev, member: "", status: "Present" }));
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to mark attendance");
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mark-attendance-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[24px] p-6 sm:p-8 w-full max-w-md shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2
          id="mark-attendance-title"
          className="text-xl font-bold text-slate-900 dark:text-white mb-6"
        >
          Mark Attendance
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="attendance-member-select"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Select Member
            </label>
            <select
              id="attendance-member-select"
              name="member"
              value={formData.member}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            >
              <option value="" disabled hidden>
                Choose a member
              </option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.fullName} ({member.division})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="attendance-date-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Date
            </label>
            <input
              id="attendance-date-input"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="attendance-status-select"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Status
            </label>
            <select
              id="attendance-status-select"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Late">Excused (Heads Up)</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0a2c6d] dark:bg-blue-600 rounded-xl hover:bg-[#082254] dark:hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MarkAttendanceModal;
