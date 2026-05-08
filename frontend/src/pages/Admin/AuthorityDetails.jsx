import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../../utils/api";
import Loader from "../../components/Loader";

export default function AdminAuthorityDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminAuthority", id],
    queryFn: async () => {
      // Reuse users endpoint for details
      const res = await api.get(`/admin/authorities/${id}`);
      return res.data;
    },
    staleTime: 0,
  });

  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl border border-[#E1EEBC]">
          <p className="text-red-600 mb-2">Failed to load authority.</p>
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

  const user = data?.user;

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <button
          className="text-[#328E6E] hover:text-[#67AE6E]"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
        <div className="mt-4 bg-white rounded-xl border border-[#E1EEBC] p-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {user?.name}{" "}
            <span className="text-sm font-medium text-[#328E6E]">
              (Authority)
            </span>
          </h1>
          <div className="mt-3 grid sm:grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-gray-500">Email</div>
              <div className="text-gray-900">{user?.email}</div>
            </div>
            <div>
              <div className="text-sm text-gray-500">Phone</div>
              <div className="text-gray-900">{user?.phone}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-sm text-gray-500">Designation</div>
              <div className="text-gray-900"><user className="de">{user?.designation}</user></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
