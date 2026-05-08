import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";
import Loader from "../../components/Loader";

const Icons = {
  users: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M7.5 6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm9 0a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM3 18.25A3.25 3.25 0 0 1 6.25 15h2.5A3.25 3.25 0 0 1 12 18.25V19H3v-.75Zm9 0A3.25 3.25 0 0 1 15.25 15h2.5A3.25 3.25 0 0 1 21 18.25V19h-9v-.75Z" />
    </svg>
  ),
  shield: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M12 2 4.5 5v6c0 5.55 3.84 8.82 7.5 10 3.66-1.18 7.5-4.45 7.5-10V5L12 2Z" />
    </svg>
  ),
  alert: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-6 w-6"
    >
      <path d="M12 2 1 21h22L12 2Zm1 15h-2v2h2v-2Zm0-8h-2v6h2V9Z" />
    </svg>
  ),
};

function StatCard({ title, value, icon, accentClass, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group relative text-left rounded-2xl border border-[#E1EEBC] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67AE6E]"
    >
      <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-[#E1EEBC]/50 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-gray-500">
            {title}
          </div>
          <div className="mt-2 text-4xl font-extrabold text-gray-900">
            {value}
          </div>
        </div>
        <div
          className={`ml-4 flex h-12 w-12 items-center justify-center rounded-xl text-[#328E6E] ${accentClass} transition-all group-hover:scale-110 group-hover:text-white`}
        >
          {icon}
        </div>
      </div>
      <div className="mt-5 flex items-center text-sm font-medium text-[#328E6E]">
        <span>View details</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5"
        >
          <path
            fillRule="evenodd"
            d="M10.293 3.293a1 1 0 0 1 1.414 0l5 5a1 1 0 0 1 0 1.414l-5 5a1 1 0 1 1-1.414-1.414L13.586 11H4a1 1 0 1 1 0-2h9.586l-3.293-3.293a1 1 0 0 1 0-1.414Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </button>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminAnalytics"],
    queryFn: async () => {
      const res = await api.get("/admin/analytics");
      return res.data;
    },
    staleTime: 0,
  });

  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl border border-[#E1EEBC]">
          <p className="text-red-600 mb-2">Failed to load analytics.</p>
          <button
            className="px-4 py-2 rounded-md bg-[#328E6E] text-white"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const {
    totalUsers = 0,
    totalAuthorities = 0,
    totalProblems = 0,
  } = data || {};

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">
            Admin Analytics
          </h1>
          <p className="mt-1 text-gray-600">
            Quick overview of users, authorities, and reported problems.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon={Icons.users}
            accentClass="bg-[#E1EEBC] group-hover:bg-[#67AE6E]"
            onClick={() => navigate("/admin/users")}
          />
          <StatCard
            title="Total Authorities"
            value={totalAuthorities}
            icon={Icons.shield}
            accentClass="bg-[#90C67C] group-hover:bg-[#328E6E]"
            onClick={() => navigate("/admin/authority")}
          />
          <StatCard
            title="Total Problems"
            value={totalProblems}
            icon={Icons.alert}
            accentClass="bg-[#67AE6E] group-hover:bg-[#328E6E]"
            onClick={() => navigate("/admin/problems")}
          />
        </div>
      </div>
    </div>
  );
}
