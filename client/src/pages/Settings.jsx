import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const Settings = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111827]">Account Settings</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your profile and system preferences.
        </p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-[20px] p-8 shadow-sm border border-gray-100 max-w-2xl">
        <h2 className="text-lg font-bold text-[#111827] mb-6">
          Profile Information
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
              {user?.fullName}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
              {user?.email}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assigned Role
            </label>
            <div className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg font-semibold text-[#0a2c6d]">
              {user?.role}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Need to change your password or update role permissions? Please
            contact the system administrator.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Settings;
