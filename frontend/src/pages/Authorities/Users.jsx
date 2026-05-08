import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";

export default function AuthorityUsers() {
  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["authority-users"],
    queryFn: async () => (await api.get("/authority/users")).data,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#124d3b]">
            Users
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
          <div className="text-gray-600">Loading users…</div>
        ) : isError ? (
          <div className="text-red-600">
            {error?.response?.data?.message || "Failed to load users"}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phone
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Verified
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {(data?.users || []).map((u, idx) => (
                  <tr key={idx} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {u.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {u.phone}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {u.isVerified ? (
                        <span className="px-2 py-1 rounded bg-green-100 text-green-800 text-xs">
                          Verified
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-yellow-100 text-yellow-800 text-xs">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {(!data?.users || data.users.length === 0) && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-sm text-gray-500"
                    >
                      No users found in your address.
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
