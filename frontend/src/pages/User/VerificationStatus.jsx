import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import Loader from "../../components/Loader";

const StatusBadge = ({ status }) => {
  const color =
    status === "approved"
      ? "bg-green-100 text-green-800"
      : status === "rejected"
      ? "bg-red-100 text-red-800"
      : "bg-yellow-100 text-yellow-800"; // pending
  const label = status?.replace(/_/g, " ") || "pending";
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${color}`}
    >
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
};

export default function VerificationStatus() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["authUser2"],
    queryFn: async () => {
      console.log("Fetching auth user data from verification-status");
      const res = await api.get("/auth/user");
      return res.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    cacheTime: 0,
    refetchOnMount: "always",
  });

  const user = data?.user;

  if (isLoading && !user) return <Loader />;

  const name = (user?.name || "User").split(" ")[0];
  const status =
    user?.verificationStatus || (user?.isVerified ? "approved" : "pending");

  return (
    <div className="min-h-screen bg-gray-50 flex items-center">
      <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow p-8 border border-gray-100">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Verification Status
            </h1>
            <StatusBadge status={status} />
          </div>
          {!user && !isLoading && !error && (
            <div className="mt-6 text-gray-700">
              <p className="text-sm">No user data available yet.</p>
              <button
                onClick={() => refetch()}
                className="mt-3 inline-flex items-center px-3 py-2 rounded-md text-white bg-[#328E6E] hover:bg-[#67AE6E] text-sm"
              >
                Retry Fetch
              </button>
            </div>
          )}

          {user && (
            <div className="mt-6 text-gray-700 space-y-3">
              {status === "pending" && (
                <>
                  <p className="text-lg">
                    Hi{" "}
                    <span className="font-semibold text-gray-900">{name}</span>,
                    your Aadhaar verification is
                    <span className="ml-1 font-semibold">Pending</span>.
                  </p>
                  <p className="text-gray-600">
                    Please wait while your details and documents are verified.
                  </p>
                  <p className="text-gray-600">
                    This usually takes 1-3 business days.
                  </p>
                </>
              )}

              {status === "rejected" && (
                <>
                  <p className="text-lg">
                    Hi{" "}
                    <span className="font-semibold text-gray-900">{name}</span>,
                    your Aadhaar verification was
                    <span className="ml-1 font-semibold">Rejected</span>.
                  </p>
                  <p className="text-gray-600">
                    Please provide correct & valid information and try again.
                  </p>
                </>
              )}

              {status === "approved" && (
                <>
                  <p className="text-lg">
                    Hi{" "}
                    <span className="font-semibold text-gray-900">{name}</span>,
                    your Aadhaar has been
                    <span className="ml-1 font-semibold">Approved</span>.
                  </p>
                  <p className="text-gray-600">
                    You can now access dashboard and raise your ward Issues.
                  </p>
                  <div className="pt-2">
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center px-4 py-2 rounded-md text-white bg-[#328E6E] hover:bg-[#67AE6E]"
                    >
                      Go to Dashboard
                    </Link>
                  </div>
                </>
              )}
            </div>
          )}

          {error && (
            <div className="mt-6 text-sm text-red-600">
              Failed to load status.
              <button
                className="ml-2 underline text-[#328E6E]"
                onClick={() => refetch()}
              >
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
