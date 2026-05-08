import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../utils/api";

export default function AuthorityDashboard() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["authority-analytics"],
    queryFn: async () => (await api.get("/authority/analytics")).data,
    staleTime: 0,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#124d3b]">
            Authority Dashboard
          </h1>
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className={`rounded-md px-3 py-2 text-sm text-white ${
              isRefetching ? "bg-gray-300" : "bg-[#328E6E] hover:bg-[#2a7b5e]"
            }`}
          >
            {isRefetching ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {isLoading ? (
          <div className="text-gray-600">Loading analytics…</div>
        ) : isError ? (
          <div className="text-red-600">
            {error?.response?.data?.message || "Failed to load analytics"}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/authority/users"
              className="group relative overflow-hidden bg-gradient-to-br from-white to-[#F8FBF0] rounded-xl shadow p-6 border border-[#E1EEBC] hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-medium text-gray-600">
                    Users in your Ward
                  </h2>
                  <p className="mt-2 text-3xl font-extrabold text-[#124d3b] tracking-tight">
                    {data?.usersCount ?? 0}
                  </p>
                </div>
                <span className="text-[#328E6E] group-hover:scale-110 transition-transform text-xl">
                  👥
                </span>
              </div>
              <div className="mt-4 flex items-center text-xs font-medium text-[#328E6E] group-hover:text-[#2a7b5e]">
                View all users →
              </div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[#328E6E] transition" />
            </Link>
            <Link
              to="/authority/members"
              className="group relative overflow-hidden bg-gradient-to-br from-white to-[#F8FBF0] rounded-xl shadow p-6 border border-[#E1EEBC] hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-medium text-gray-600">
                    Authorities in your Ward
                  </h2>
                  <p className="mt-2 text-3xl font-extrabold text-[#124d3b] tracking-tight">
                    {data?.authoritiesCount ?? 0}
                  </p>
                </div>
                <span className="text-[#328E6E] group-hover:scale-110 transition-transform text-xl">
                  🏛️
                </span>
              </div>
              <div className="mt-4 flex items-center text-xs font-medium text-[#328E6E] group-hover:text-[#2a7b5e]">
                View all members →
              </div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[#328E6E] transition" />
            </Link>
            <Link
              to="/authority/problems"
              className="group relative overflow-hidden bg-gradient-to-br from-white to-[#F8FBF0] rounded-xl shadow p-6 border border-[#E1EEBC] hover:shadow-md transition"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-sm font-medium text-gray-600">
                    Problems in your Ward
                  </h2>
                  <p className="mt-2 text-3xl font-extrabold text-[#124d3b] tracking-tight">
                    {data?.problemsCount ?? 0}
                  </p>
                </div>
                <span className="text-[#328E6E] group-hover:scale-110 transition-transform text-xl">
                  ⚠️
                </span>
              </div>
              <div className="mt-4 flex items-center text-xs font-medium text-[#328E6E] group-hover:text-[#2a7b5e]">
                View all problems →
              </div>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[#328E6E] transition" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
