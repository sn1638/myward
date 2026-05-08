import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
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

const actionOptions = [
  { value: "issue_acknowledged", label: "Issue Acknowledged" },
  { value: "team_dispatched", label: "Team Dispatched" },
  { value: "work_started", label: "Work Started" },
  { value: "materials_procured", label: "Materials Procured" },
  { value: "site_inspected", label: "Site Inspected" },
  {
    value: "work_paused_rain_or_material_shortage",
    label: "Work Paused (Rain / Material Shortage)",
  },
  {
    value: "waiting_other_department_approval",
    label: "Waiting for Another Dept Approval",
  },
  { value: "field_staff_assigned", label: "Field Staff Assigned" },
  { value: "work_order_generated", label: "Work Order Generated" },
  { value: "issue_resolved", label: "Issue Resolved" },
];

export default function AuthorityProblemDetails() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [actionType, setActionType] = useState("");
  const [actionDescription, setActionDescription] = useState("");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["problem", id],
    queryFn: async () => (await api.get(`/problems/${id}`)).data,
    enabled: Boolean(id),
  });

  const {
    data: actionsData,
    isLoading: loadingActions,
    refetch: refetchActions,
  } = useQuery({
    queryKey: ["problem_actions", id],
    queryFn: async () => (await api.get(`/problems/${id}/actions`)).data,
    enabled: Boolean(id),
  });

  const { mutate: submitAction, isPending: submitting } = useMutation({
    mutationFn: async () => {
      const payload = { actionType, actionDescription };
      return (await api.post(`/problems/${id}/actions`, payload)).data;
    },
    onSuccess: () => {
      toast.success("Action recorded");
      setActionDescription("");
      setActionType("");
      refetch();
      refetchActions();
      queryClient.invalidateQueries(["problem_actions", id]);
    },
    onError: (e) => {
      toast.error(e?.response?.data?.message || "Failed to record action");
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
  const meta = data?.meta || {};
  const addr = p?.address || {};

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            onClick={() => {
              refetch();
              refetchActions();
            }}
            className="rounded-md px-3 py-2 text-sm text-white bg-[#328E6E] hover:bg-[#2a7b5e]"
          >
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
              {Array.isArray(p?.media) && p.media.length ? (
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
                <div className="text-sm text-gray-500">Loading actions…</div>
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
                          {a.problemStatus.replace("_", " ")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-gray-500">
                  No actions recorded yet.
                </div>
              )}
            </section>
          </div>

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
                    <div>Ward - {addr.wardNumber || "-"}</div>
                    <div>Village/Town - {addr.village || "-"}</div>
                    <div>District - {addr.city || "-"}</div>
                    <div>State - {addr.state || "-"}</div>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Take Action
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Action Type
                  </label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className="w-full rounded-md border-gray-300 focus:ring-[#328E6E] focus:border-[#328E6E] text-sm"
                  >
                    <option value="">Select an action</option>
                    {actionOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={actionDescription}
                    onChange={(e) => setActionDescription(e.target.value)}
                    rows={4}
                    className="w-full rounded-md border-gray-300 focus:ring-[#328E6E] focus:border-[#328E6E] text-sm"
                    placeholder="Provide details (e.g. team dispatched, assessing severity)..."
                  ></textarea>
                </div>
                <button
                  disabled={
                    !actionType || !actionDescription.trim() || submitting
                  }
                  onClick={() => submitAction()}
                  className={`w-full inline-flex justify-center items-center rounded-md px-4 py-2 text-sm font-medium text-white shadow ${
                    submitting
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-[#328E6E] hover:bg-[#2a7b5e]"
                  }`}
                >
                  {submitting ? "Submitting..." : "Submit Action"}
                </button>
              </div>
            </section>

            <section className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Votes
              </h2>
              <div className="text-sm text-gray-700 space-y-1">
                <div>Upvotes: {meta.upvotes || 0}</div>
                <div>Downvotes: {meta.downvotes || 0}</div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
