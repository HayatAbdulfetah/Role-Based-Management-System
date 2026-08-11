import { Outlet, Navigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const DashboardLayout = () => {
  const { user } = useContext(AuthContext);

  // Protected Route Logic: If they aren't logged in, kick them back to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-[#F4F7FE]">
      {" "}
      {/* Very light gray background for the main app */}
      {/* Left Sidebar */}
      <Sidebar />
      {/* Right Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {/* <Outlet /> is where the child routes (Dashboard, Members, etc.) will render */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
