import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";
import { Link } from "react-router-dom";

const statusChip = (status) => {
  const base =
    "inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium";
  switch (status) {
    case "initial":
      return base + " bg-gray-100 text-gray-800";
    case "acknowledged":
      return base + " bg-blue-100 text-blue-800";
    case "in_progress":
      return base + " bg-yellow-100 text-yellow-800";
    case "resolved":
      return base + " bg-green-100 text-green-800";
    default:
      return base + " bg-gray-100 text-gray-800";
  }
};

const ProblemLists = () => {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["myProblems"],
    queryFn: async () => {
      const res = await api.get("/problems/mine");
      return res.data?.problems || [];
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#124d3b]">
            Your Reports
          </h1>
          <p className="text-sm text-gray-600">
            All issues you have submitted, newest first.
          </p>
        </div>
        <button
          onClick={() => refetch()}
          className={`rounded-md px-3 py-2 text-sm text-white ${
            isRefetching
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-[#328E6E] hover:bg-[#2a7b5e]"
          }`}
          disabled={isRefetching}
        >
          {isRefetching ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="text-gray-600">Loading…</div>
      ) : isError ? (
        <div className="text-red-600">
          {error?.response?.data?.message || "Failed to load problems"}
        </div>
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
          No reports yet. When you submit issues, they will appear here.
        </div>
      ) : (
        <ul className="space-y-3">
          {data.map((p) => (
            <li
              key={p._id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                    {p.title}
                  </h3>
                  <div className="mt-1 text-sm text-gray-500">
                    {new Date(p.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={statusChip(p.status)}>
                    {p.status.replace("_", " ")}
                  </span>
                  <Link
                    to={`/user/problem/${p._id}`}
                    className="inline-flex items-center rounded-md bg-[#67AE6E] px-3 py-2 text-white text-sm font-medium hover:bg-[#549b63]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProblemLists;
