import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";
import Loader from "../../components/Loader";

export default function AdminUsers() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      const res = await api.get("/admin/users");
      return res.data;
    },
    staleTime: 0,
  });

  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl border border-[#E1EEBC]">
          <p className="text-red-600 mb-2">Failed to load users.</p>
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

  const users = data?.users || [];

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">All Users</h1>
        <div className="bg-white rounded-xl border border-[#E1EEBC] overflow-hidden">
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
                  Status
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{u.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{u.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{u.phone}</td>
                  <td className="px-4 py-3 text-sm">
                    {u.verificationStatus === "rejected" ? (
                      <span className="px-2 py-1 rounded-full text-white bg-red-500 text-xs">
                        Rejected
                      </span>
                    ) : u.isVerified ? (
                      <span className="px-2 py-1 rounded-full text-white bg-[#67AE6E] text-xs">
                        Verified
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-[#328E6E] bg-[#E1EEBC] text-xs">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      className="text-[#328E6E] hover:text-[#67AE6E] font-medium"
                      onClick={() => navigate(`/admin/users/${u._id}`)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
