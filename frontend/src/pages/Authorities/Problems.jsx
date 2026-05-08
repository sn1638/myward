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

export default function AuthorityProblems() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["authority-problems"],
    queryFn: async () => (await api.get("/authority/problems")).data,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#124d3b]">
            Problems in your Ward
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
          <div className="text-gray-600">Loading problems…</div>
        ) : isError ? (
          <div className="text-red-600">
            {error?.response?.data?.message || "Failed to load problems"}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow">
            <ul className="divide-y divide-gray-100">
              {(data?.problems || []).map((p) => (
                <li
                  key={p._id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-gray-50"
                >
                  <div>
                    <div className="font-semibold text-gray-900">{p.title}</div>
                    <div className="text-sm text-gray-600">
                      Posted by {p.postedBy?.name || "Unknown"} •{" "}
                      {new Date(p.createdAt).toLocaleDateString()}
                    </div>
                    <div className="mt-1 text-sm text-gray-700">
                      Category: <span className="capitalize">{p.category}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={statusChipCls(p.status)}>
                      {p.status?.replace("_", " ")}
                    </span>
                    <Link
                      to={`/authority/problemDetails/${p._id}`}
                      className="rounded-md bg-[#328E6E] text-white text-sm px-3 py-2 hover:bg-[#2a7b5e]"
                    >
                      View
                    </Link>
                  </div>
                </li>
              ))}
              {(!data?.problems || data.problems.length === 0) && (
                <li className="p-6 text-center text-sm text-gray-500">
                  No problems found in your address.
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
