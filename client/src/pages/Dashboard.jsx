import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);

  // State to hold our calculated live data
  const [dashboardStats, setDashboardStats] = useState({
    totalMembers: 0,
    presentToday: 0,
    absentToday: 0,
    activeDivisions: 0,
  });
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };

        // 1. Everyone fetches Members
        const membersRes = await axios.get(
          "http://localhost:5000/api/members",
          config,
        );
        const members = membersRes.data;

        // 2. ONLY Admins and Supervisors are allowed to fetch Attendance!
        let attendance = [];
        if (user.role === "Admin" || user.role === "Supervisor") {
          try {
            const attendanceRes = await axios.get(
              "http://localhost:5000/api/attendance",
              config,
            );
            attendance = attendanceRes.data;
          } catch (err) {
            console.error("Attendance fetch blocked:", err.message);
          }
        }

        // Calculations
        const totalMembers = members.length;
        const uniqueDivisions = new Set(
          members.map((member) => member.division),
        );
        const activeDivisions = uniqueDivisions.size;

        let presentCount = 0;
        let absentCount = 0;

        // This will safely skip for normal Users since their attendance array is empty
        const today = new Date().toISOString().split("T")[0];
        attendance.forEach((record) => {
          const recordDate = new Date(record.date).toISOString().split("T")[0];
          if (recordDate === today) {
            if (record.status === "Present") presentCount++;
            if (record.status === "Absent") absentCount++;
          }
        });

        // Update state
        setDashboardStats({
          totalMembers,
          presentToday: presentCount,
          absentToday: absentCount,
          activeDivisions,
        });

        setLoading(false);
      } catch (error) {
        console.error("Error loading dashboard data", error);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.token, user.role]); // Added user.role as a dependency here

  // Our UI cards, now dynamically linked to our state variables!
  const stats = [
    {
      title: "Total Members",
      value: dashboardStats.totalMembers,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-blue-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      bgColor: "bg-blue-100",
    },
    {
      title: "Present Today",
      value: dashboardStats.presentToday,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-emerald-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      bgColor: "bg-emerald-100",
    },
    {
      title: "Absent",
      value: dashboardStats.absentToday,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-red-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
      bgColor: "bg-red-100",
    },
    {
      title: "Active Divisions",
      value: dashboardStats.activeDivisions,
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 text-purple-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      ),
      bgColor: "bg-purple-100",
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#111827]">
          Welcome back, {user?.fullName}! 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          You are logged in as an{" "}
          <span className="font-semibold text-[#0a2c6d]">{user?.role}</span>.
          Here is what is happening today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100 flex items-center"
          >
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${stat.bgColor} mr-4`}
            >
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.title}</p>
              <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-[20px] p-8 shadow-sm border border-gray-100 min-h-[400px]">
        <h2 className="text-lg font-bold text-[#111827] mb-4">
          System Overview
        </h2>
        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-16 w-16 mb-4 text-gray-200"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <p>Your dashboard is fully synced with the database.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
