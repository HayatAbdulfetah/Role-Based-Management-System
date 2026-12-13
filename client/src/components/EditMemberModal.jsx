import { useState, useContext } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const EditMemberModal = ({ isOpen, onClose, onSuccess, member }) => {
  const { user } = useContext(AuthContext);

  const [formData, setFormData] = useState(() => ({
    fullName: member?.fullName || "",
    email: member?.email || "",
    phone: member?.phone || "",
    division: member?.division || "",
    status: member?.status || "Active",
  }));

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen || !member) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
      };

      await axios.put(
        `http://localhost:5000/api/members/${member._id}`,
        formData,
        config,
      );

      setLoading(false);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update member");
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-member-title"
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
          id="edit-member-title"
          className="text-xl font-bold text-slate-900 dark:text-white mb-6"
        >
          Edit Member
        </h2>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-fullName"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="edit-fullName"
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Email Address
            </label>
            <input
              id="edit-email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-phone"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Phone Number
            </label>
            <input
              id="edit-phone"
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-division"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Division
            </label>
            <input
              id="edit-division"
              type="text"
              name="division"
              value={formData.division}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
              required
            />
          </div>

          <div>
            <label
              htmlFor="edit-status"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Status
            </label>
            <select
              id="edit-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 dark:focus:ring-blue-500/40"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
              {loading ? "Saving..." : "Update Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMemberModal;
