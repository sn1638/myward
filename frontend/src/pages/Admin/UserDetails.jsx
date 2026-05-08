import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../utils/api";
import Loader from "../../components/Loader";
import toast from "react-hot-toast";

export default function AdminUserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminUser", id],
    queryFn: async () => {
      const res = await api.get(`/admin/users/${id}`);
      return res.data;
    },
    staleTime: 0,
  });

  const { mutateAsync: verifyMutate, isPending: isVerifying } = useMutation({
    mutationFn: () => api.patch(`/admin/users/${id}/verify`),
    onSuccess: (res) => {
      toast.success(res?.data?.message || "User verified");
      queryClient.invalidateQueries({ queryKey: ["adminUser", id] });
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Verification failed");
    },
  });

  const { mutateAsync: rejectMutate, isPending: isRejecting } = useMutation({
    mutationFn: () => api.patch(`/admin/users/${id}/reject`),
    onSuccess: (res) => {
      toast.success(res?.data?.message || "User rejected");
      queryClient.invalidateQueries({ queryKey: ["adminUser", id] });
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Rejection failed");
    },
  });

  if (isLoading) return <Loader />;
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-6 rounded-xl border border-[#E1EEBC]">
          <p className="text-red-600 mb-2">Failed to load user.</p>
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
  const onboarded = Boolean(user?.isOnBoarded);
  const verified = Boolean(user?.isVerified);

  const addressBlocks = (user?.address || []).map((a) => (
    <div
      key={a._id}
      className="rounded-lg border border-gray-100 bg-gray-50 p-3"
    >
      <div className="text-sm text-gray-800">
        <span className="font-medium">Ward number:</span> {a.wardNumber || "—"}
      </div>
      <div className="text-sm text-gray-800">
        <span className="font-medium">Village/Town:</span> {a.village || "—"}
      </div>
      <div className="text-sm text-gray-800">
        <span className="font-medium">District:</span> {a.city || "—"}
      </div>
      <div className="text-sm text-gray-800">
        <span className="font-medium">State:</span> {a.state || "—"}
      </div>
      <div className="text-sm text-gray-800">
        <span className="font-medium">Country:</span> {a.country || "—"}
      </div>
    </div>
  ));

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4">
        <button
          className="text-[#328E6E] hover:text-[#67AE6E]"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>
        <div className="mt-4 bg-white rounded-xl border border-[#E1EEBC] p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <span className="text-gray-700">{user?.email}</span>
                <span className="text-gray-300">•</span>
                <span className="text-gray-700">{user?.phone}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  verified
                    ? "bg-[#67AE6E] text-white"
                    : "bg-[#E1EEBC] text-[#328E6E]"
                }`}
              >
                {verified ? "Verified" : "Pending"}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                  onboarded
                    ? "bg-[#90C67C] text-white"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {onboarded ? "Boarded" : "Not Boarded"}
              </span>
            </div>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-6">
            {onboarded ? (
              <>
                <div className="sm:col-span-2">
                  <div className="text-sm font-semibold text-gray-600 mb-2">
                    Address
                  </div>
                  {user?.address?.length ? (
                    <div className="grid sm:grid-cols-2 gap-3">
                      {addressBlocks}
                    </div>
                  ) : (
                    <div className="text-gray-900">—</div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="text-sm font-semibold text-gray-600">
                    Aadhaar Number
                  </div>
                  <div className="mt-1 text-gray-900">
                    {user?.aadhaarNumber || "—"}
                  </div>
                </div>

                {user?.aadhaarPhotos?.length ? (
                  <div className="sm:col-span-2">
                    <div className="text-sm font-semibold text-gray-600 mb-2">
                      Aadhaar Photos
                    </div>
                    <div className="flex flex-wrap gap-4">
                      {user.aadhaarPhotos.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt={`aadhaar-${idx}`}
                          className="h-36 w-auto rounded-lg border border-gray-200 shadow-sm hover:shadow transition"
                        />
                      ))}
                    </div>
                  </div>
                ) : null}
              </>
            ) : (
              <div className="sm:col-span-2">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div className="text-amber-900 font-medium">
                    User not Boarded
                  </div>
                  <div className="text-amber-800 text-sm mt-1">
                    Aadhaar and address details are unavailable until onboarding
                    completes.
                  </div>
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <div className="text-sm font-semibold text-gray-600">
                Total Problems Posted
              </div>
              <div className="mt-1 text-gray-900">
                {user?.problemsPosted?.length || 0}
              </div>
            </div>
          </div>

          {onboarded &&
            !verified &&
            user?.verificationStatus !== "rejected" && (
              <div className="mt-8 flex gap-3">
                <button
                  disabled={isVerifying}
                  onClick={() => verifyMutate()}
                  className={`px-4 py-2 rounded-md text-white ${
                    isVerifying
                      ? "bg-gray-400"
                      : "bg-[#328E6E] hover:bg-[#67AE6E]"
                  }`}
                >
                  {isVerifying ? "Verifying..." : "Verify User"}
                </button>
                <button
                  disabled={isRejecting}
                  onClick={() => rejectMutate()}
                  className={`px-4 py-2 rounded-md text-white ${
                    isRejecting ? "bg-gray-400" : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {isRejecting ? "Rejecting..." : "Reject User"}
                </button>
              </div>
            )}
          {user?.verificationStatus === "rejected" && (
            <div className="mt-8 flex">
              <span className="px-3 py-2 rounded-md bg-red-100 text-red-700 text-sm font-medium">
                User Rejected
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
