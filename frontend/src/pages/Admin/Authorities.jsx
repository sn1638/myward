import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";
import Loader from "../../components/Loader";

export default function AdminAuthorities() {
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminAuthorities"],
    queryFn: async () => {
      const res = await api.get("/admin/authorities");
      return res.data;
    },
    staleTime: 0,
  });

  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl border border-[#E1EEBC]">
          <p className="text-red-600 mb-2">Failed to load authorities.</p>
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

  const authorities = data?.authorities || [];

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          All Authorities
        </h1>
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
                  Designation
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {authorities.map((a) => (
                <tr key={a._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{a.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{a.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{a.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {a.designation || "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      className="text-[#328E6E] hover:text-[#67AE6E] font-medium"
                      onClick={() => navigate(`/admin/authority/${a._id}`)}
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
