import React from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import api from "../../utils/api";
import toast from "react-hot-toast";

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

export default function ProblemDetails() {
  const { id } = useParams();

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ["problem", id],
    queryFn: async () => {
      const res = await api.get(`/problems/${id}`);
      return res.data;
    },
    enabled: Boolean(id),
  });
  const { data: actionsData, isLoading: loadingActions } = useQuery({
    queryKey: ["problem_actions", id],
    queryFn: async () => (await api.get(`/problems/${id}/actions`)).data,
    enabled: Boolean(id),
  });

  const { mutate: vote, isPending: voting } = useMutation({
    mutationFn: async (type) => {
      const res = await api.patch(`/problems/${id}/vote`, { type });
      return res.data;
    },
    onSuccess: () => {
      refetch();
    },
    onError: (e) => {
      toast.error(e?.response?.data?.message || "Failed to vote");
    },
  });

  if (isLoading) return <div className="p-6 text-gray-600">Loading…</div>;
  if (isError)
    return (
      <div className="p-6 text-red-600">
        {error?.response?.data?.message || "Failed to load problem"}
      </div>
    );

  const p = data?.problem;
  const meta = data?.meta || { upvotes: 0, downvotes: 0 };

  const addr = p?.address || {};
  const wardNumber = addr.wardNumber || "-";
  const village = addr.village || "-"; // village/town
  const district = addr.city || "-"; // mapping city -> district per request
  const state = addr.state || "-";

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#124d3b]">
              {p?.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <span>
                Posted on {new Date(p?.createdAt).toLocaleDateString()}
              </span>
              <span>•</span>
              <span>By {p?.postedBy?.name || "Unknown"}</span>
              <span>•</span>
              <span className={statusChipCls(p?.status)}>
                {p?.status?.replace("_", " ")}
              </span>
            </div>
          </div>
          <button
            onClick={() => refetch()}
            disabled={isRefetching}
            className={`rounded-md px-3 py-2 text-sm text-white ${
              isRefetching
                ? "bg-gray-300 cursor-not-allowed"
                : "bg-[#328E6E] hover:bg-[#2a7b5e]"
            }`}
          >
            {isRefetching ? "Refreshing…" : "Refresh"}
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: details */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-3">
                Description
              </h2>
              <p className="text-gray-700 whitespace-pre-line">
                {p?.description}
              </p>
            </section>

            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Images
              </h2>
              {Array.isArray(p?.media) && p.media.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {p.media.map((url, i) => (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-md overflow-hidden border border-gray-200 bg-white hover:opacity-90"
                    >
                      <img
                        src={url}
                        alt={`evidence-${i}`}
                        className="h-36 w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No images provided.</p>
              )}
            </section>

            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Updates
              </h2>
              {loadingActions ? (
                <div className="text-sm text-gray-500">Loading updates…</div>
              ) : actionsData?.actions?.length ? (
                <ul className="space-y-4">
                  {actionsData.actions.map((a) => (
                    <li
                      key={a._id}
                      className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                    >
                      <div className="flex flex-wrap justify-between gap-2 mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {a.updatedBy?.name || "Unknown"}{" "}
                          {a.updatedBy?.designation
                            ? `(${a.updatedBy.designation})`
                            : ""}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(a.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="mb-2 text-xs">
                        Action:{" "}
                        <span className="font-semibold">
                          {a.actionType.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="text-sm text-gray-700 whitespace-pre-line">
                        {a.actionDescription}
                      </div>
                      <div className="mt-2 text-xs">
                        Status after action:{" "}
                        <span className="font-medium">
                          {a.problemStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-gray-500">No updates yet.</div>
              )}
            </section>
          </div>

          {/* Right: meta and actions */}
          <div className="space-y-6">
            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Details
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Category</dt>
                  <dd className="text-gray-900 capitalize">{p?.category}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Posted By</dt>
                  <dd className="text-gray-900">
                    {p?.postedBy?.name || "Unknown"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Posted On</dt>
                  <dd className="text-gray-900">
                    {new Date(p?.createdAt).toLocaleString()}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Status</dt>
                  <dd className="text-gray-900">
                    <span className={statusChipCls(p?.status)}>
                      {p?.status?.replace("_", " ")}
                    </span>
                  </dd>
                </div>
                <div className="pt-2 border-t border-gray-100">
                  <dt className="text-gray-500 mb-2">Address</dt>
                  <dd className="text-gray-900 space-y-1">
                    <div>Ward Number - {wardNumber}</div>
                    <div>Village/Town - {village}</div>
                    <div>District - {district}</div>
                    <div>State - {state}</div>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Votes
              </h2>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex gap-3 order-1">
                  <button
                    className={`inline-flex items-center gap-1 rounded-md px-4 py-2 text-sm font-medium text-white transition shadow ${
                      voting
                        ? "bg-gray-300 cursor-not-allowed"
                        : `bg-[#328E6E] hover:bg-[#2a7b5e] ${
                            meta.currentUserVote === "up"
                              ? "ring-2 ring-[#328E6E] ring-offset-2"
                              : ""
                          }`
                    }`}
                    disabled={voting}
                    onClick={() => vote("up")}
                  >
                    <span className="text-xs">▲</span> Upvote
                  </button>
                  <button
                    className={`inline-flex items-center gap-1 rounded-md px-4 py-2 text-sm font-medium text-white transition shadow ${
                      voting
                        ? "bg-gray-300 cursor-not-allowed"
                        : `bg-red-500 hover:bg-red-600 ${
                            meta.currentUserVote === "down"
                              ? "ring-2 ring-red-400 ring-offset-2"
                              : ""
                          }`
                    }`}
                    disabled={voting}
                    onClick={() => vote("down")}
                  >
                    <span className="text-xs">▼</span> Downvote
                  </button>
                </div>
                <div className="flex items-center gap-6 text-sm font-medium text-gray-700 order-3 sm:order-2">
                  <span className="flex items-center gap-1">
                    <span className="text-gray-500">Up:</span> {meta.upvotes}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="text-gray-500">Down:</span>{" "}
                    {meta.downvotes}
                  </span>
                </div>
                <div className="basis-full text-xs text-gray-500 order-2 sm:order-3">
                  Click again to remove your vote.
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
