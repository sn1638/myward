import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../utils/api";

const chip = (cls) =>
  `inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium ${cls}`;
const statusChipCls = (status) => {
  switch (status) {
    case "initial":
      return chip("bg-gray-100 text-gray-800");
    case "acknowledged":
      return chip("bg-blue-100 text-blue-800");
    case "in_progress":
      return chip("bg-yellow-100 text-yellow-800");
    case "resolved":
      return chip("bg-green-100 text-green-800");
    default:
      return chip("bg-gray-100 text-gray-800");
  }
};

export default function CommunityProblems() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["address-problems"],
    queryFn: async () => (await api.get("/problems/address")).data,
    staleTime: 0,
  });

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              Ward Community Issues
            </h1>
            <p className="mt-1 text-gray-600 text-sm">
              All reported problems in your address, posted by anyone.
            </p>
          </div>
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
          <div className="text-gray-600">Loading problems…</div>
        ) : isError ? (
          <div className="text-red-600">
            {error?.response?.data?.message || "Failed to load problems"}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow divide-y divide-gray-100">
            {(data?.problems || []).map((p) => (
              <div
                key={p._id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50"
              >
                <div>
                  <h2 className="text-sm font-semibold text-gray-900">
                    {p.title}
                  </h2>
                  <p className="text-xs text-gray-600 mt-1">
                    {new Date(p.createdAt).toLocaleDateString()} •{" "}
                    {p.postedBy?.name || "Unknown"} •{" "}
                    <span className="capitalize">{p.category}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={statusChipCls(p.status)}>
                    {p.status?.replace("_", " ")}
                  </span>
                  <Link
                    to={`/user/problem/${p._id}`}
                    className="rounded-md bg-[#328E6E] text-white text-xs px-3 py-2 hover:bg-[#2a7b5e]"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))}
            {(!data?.problems || data.problems.length === 0) && (
              <div className="p-6 text-center text-sm text-gray-500">
                No problems reported in your ward yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
