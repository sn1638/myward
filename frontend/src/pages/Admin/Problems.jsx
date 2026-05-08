import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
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

export default function AdminProblems() {
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["admin-problems"],
    queryFn: async () => (await api.get("/admin/problems")).data,
    staleTime: 0,
  });

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              All Problems
            </h1>
            <p className="mt-1 text-gray-600 text-sm">
              Every reported problem across all wards.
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
          <div className="bg-white rounded-xl border border-[#E1EEBC] overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Posted By
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ward
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {(data?.problems || []).map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {p.title}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 capitalize">
                      {p.category}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={statusChipCls(p.status)}>
                        {p.status?.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {p.postedBy?.name || "Unknown"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {p.address?.wardNumber || "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => navigate(`/admin/problem/${p._id}`)}
                        className="text-[#328E6E] hover:text-[#67AE6E] font-medium text-sm"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
                {(!data?.problems || data.problems.length === 0) && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-6 text-center text-sm text-gray-500"
                    >
                      No problems reported yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
