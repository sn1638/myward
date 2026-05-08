import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import api from "../../utils/api";

function Dashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const authData = queryClient.getQueryData(["authUser"]) || {};
  const user = authData.user || {};

  const onLogout = async () => {
    try {
      await api.post("/auth/logout");
      // clear and refetch auth to trigger guards
      queryClient.setQueryData(["authUser"], { user: null });
      await queryClient.invalidateQueries({ queryKey: ["authUser"] });
      // send user to login explicitly
      navigate("/login");
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link to="/" className="text-2xl font-bold text-[#328E6E]">
                MyWard
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full overflow-hidden ring-2 ring-[#E1EEBC] bg-gray-200 flex items-center justify-center">
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.name || "Profile"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm font-semibold text-gray-700">
                      {(user.name || "U").slice(0, 1).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="text-sm">
                  <p className="text-gray-600">Hi,</p>
                  <p className="font-semibold text-gray-900">
                    {user.name || "User"}
                  </p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-2 rounded-md bg-[#328E6E] px-3 py-2 text-white text-sm font-medium shadow hover:bg-[#2a7b5e] transition"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4"
                >
                  <path d="M3 4a1 1 0 011-1h6a1 1 0 010 2H5v10h5a1 1 0 110 2H4a1 1 0 01-1-1V4zm11.293 3.293a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414L15.586 12H9a1 1 0 110-2h6.586l-1.293-1.293a1 1 0 010-1.414z" />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
        <div className="px-4 sm:px-0">
          {/* Hero */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#E1EEBC] via-[#cfe8a8] to-[#67AE6E] py-14 px-6 sm:px-12 mb-10">
            <div className="max-w-2xl">
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#124d3b]">
                Raise Your Voice
              </h1>
              <p className="mt-4 text-lg sm:text-xl text-[#124d3b]/80">
                Speak up about issues in your ward. Report problems, track
                progress, and help make your community better.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => navigate("/user/post-problem")}
                  className="inline-flex items-center justify-center rounded-md bg-[#328E6E] px-5 py-3 text-white font-medium shadow hover:bg-[#2a7b5e] transition"
                >
                  Report an Issue
                </button>
                <button
                  onClick={() => navigate("/user/problems")}
                  className="inline-flex items-center justify-center rounded-md bg-white/80 backdrop-blur px-5 py-3 text-[#124d3b] font-medium shadow hover:bg-white transition"
                >
                  Track Your Reports
                </button>
              </div>
            </div>

            {/* Decorative */}
            <div className="absolute -right-10 -top-10 opacity-30">
              <svg
                width="220"
                height="220"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="text-[#124d3b]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5v2m6-2v2M5 11h14M7 16h10M8 21h8a3 3 0 003-3v-8a3 3 0 00-3-3H8a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
            </div>
          </div>

          {/* Actions */}
          <div className="text-center">
            <p className="text-base sm:text-lg text-gray-600 mb-8">
              Choose an action to get started
            </p>

            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Report Issue Card */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="w-12 h-12 bg-[#E1EEBC] rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <svg
                    className="w-6 h-6 text-[#328E6E]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Report Issue
                </h3>
                <p className="text-gray-600 mb-4">
                  Report a new civic issue in your ward
                </p>
                <button
                  onClick={() => navigate("/user/post-problem")}
                  className="w-full bg-[#328E6E] text-white py-2 px-4 rounded-md hover:bg-[#2a7b5e] transition duration-300"
                >
                  Report Now
                </button>
              </div>

              {/* Track Issues Card */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="w-12 h-12 bg-[#E1EEBC] rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <svg
                    className="w-6 h-6 text-[#67AE6E]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Track Issues
                </h3>
                <p className="text-gray-600 mb-4">
                  View status of your reported issues
                </p>
                <button
                  onClick={() => navigate("/user/problems")}
                  className="w-full bg-[#67AE6E] text-white py-2 px-4 rounded-md hover:bg-[#549b63] transition duration-300"
                >
                  View Issues
                </button>
              </div>

              {/* Community Card */}
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="w-12 h-12 bg-[#E1EEBC] rounded-lg flex items-center justify-center mb-4 mx-auto">
                  <svg
                    className="w-6 h-6 text-[#90C67C]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Community
                </h3>
                <p className="text-gray-600 mb-4">
                  Connect with your ward community
                </p>
                <button
                  onClick={() => navigate("/user/community")}
                  className="w-full bg-[#90C67C] text-white py-2 px-4 rounded-md hover:bg-[#67AE6E] transition duration-300"
                >
                  Check Your Ward
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
