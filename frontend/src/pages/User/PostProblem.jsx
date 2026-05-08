import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import uploadToCloudinary from "../../utils/cloudinaryUpload";

const categories = [
  "road infrastructure",
  "water supply",
  "electricity",
  "sanitation",
  "drainage",
  "street lights",
  "public safety",
  "environment",
  "garbage management",
  "healthcare",
  "education",
  "public transport",
  "other",
];

const PostProblem = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [files, setFiles] = useState([]); // File[]
  const [uploadedUrls, setUploadedUrls] = useState([]); // string[]
  const [touched, setTouched] = useState({});
  const fileInputRef = useRef(null);

  const limits = { title: 100, description: 1000, mediaMax: 5, fileSizeMB: 5 };

  const errors = useMemo(() => {
    const e = {};
    if (!title.trim()) e.title = "Title is required";
    else if (title.length > limits.title)
      e.title = `Max ${limits.title} characters`;

    if (!description.trim()) e.description = "Description is required";
    else if (description.length > limits.description)
      e.description = `Max ${limits.description} characters`;

    if (!category) e.category = "Please select a category";

    return e;
  }, [title, description, category, uploadedUrls]);

  const hasErrors = Object.keys(errors).length > 0;

  const onPickFiles = (e) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;
    const remain = limits.mediaMax - files.length;
    const add = selected.slice(0, Math.max(0, remain));
    const valid = add.filter((f) => {
      const isImg = f.type.startsWith("image/");
      const okSize = f.size <= limits.fileSizeMB * 1024 * 1024;
      if (!isImg) toast.error("Only image files are allowed");
      if (!okSize) toast.error(`Each file must be ≤ ${limits.fileSizeMB}MB`);
      return isImg && okSize;
    });
    if (valid.length + files.length > limits.mediaMax) {
      toast.error(`Maximum ${limits.mediaMax} images allowed`);
    }
    setFiles((prev) => [...prev, ...valid]);
    // reset uploaded URLs if files change
    setUploadedUrls([]);
    e.target.value = "";
  };

  const removeFile = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setUploadedUrls([]);
  };

  const { mutateAsync: submitProblem, isPending: isSubmitting } = useMutation({
    mutationFn: async (payload) => {
      const { default: api } = await import("../../utils/api.js");
      return api.post("/problems", payload);
    },
    onSuccess: (res) => {
      toast.success(res?.data?.message || "Problem reported");
      navigate("/user/problems");
    },
    onError: (error) => {
      const msg = error?.response?.data?.message || "Failed to report problem";
      toast.error(msg);
    },
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    // mark all as touched for immediate feedback
    setTouched({
      title: true,
      description: true,
      category: true,
      media: true,
    });

    if (hasErrors) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      media: uploadedUrls,
    };
    await submitProblem(payload);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#E1EEBC] via-[#90C67C] to-[#328E6E] p-8 sm:p-10 mb-8">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#124d3b]">
              Report an Issue
            </h1>
            <p className="mt-2 text-[#124d3b]/85">
              Provide clear details to help address problems efficiently.
            </p>
          </div>
          <div className="absolute right-4 -top-6 opacity-20">
            <svg
              width="180"
              height="180"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              className="text-[#124d3b]"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={onSubmit}
          className="bg-white rounded-2xl shadow p-6 sm:p-8"
        >
          {/* Title */}
          <div className="mb-6">
            <label
              className="block text-sm font-medium text-gray-700 mb-1"
              htmlFor="title"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, title: true }))}
              placeholder="e.g., Potholes on Main Street near Ward 12"
              className={`w-full rounded-md border px-3 py-2 outline-none transition ${
                touched.title && errors.title
                  ? "border-red-400 focus:ring-2 focus:ring-red-200"
                  : "border-gray-300 focus:ring-2 focus:ring-[#cfe8a8]"
              }`}
              maxLength={limits.title}
            />
            <div className="mt-1 flex items-center justify-between text-xs">
              <span
                className={
                  touched.title && errors.title
                    ? "text-red-500"
                    : "text-gray-500"
                }
              >
                {touched.title && errors.title
                  ? errors.title
                  : "Keep it concise and clear"}
              </span>
              <span className="text-gray-400">
                {title.length}/{limits.title}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label
              className="block text-sm font-medium text-gray-700 mb-1"
              htmlFor="description"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, description: true }))}
              placeholder="Describe the issue, location details, and how long it has persisted."
              rows={6}
              className={`w-full rounded-md border px-3 py-2 outline-none transition ${
                touched.description && errors.description
                  ? "border-red-400 focus:ring-2 focus:ring-red-200"
                  : "border-gray-300 focus:ring-2 focus:ring-[#cfe8a8]"
              }`}
              maxLength={limits.description}
            />
            <div className="mt-1 flex items-center justify-between text-xs">
              <span
                className={
                  touched.description && errors.description
                    ? "text-red-500"
                    : "text-gray-500"
                }
              >
                {touched.description && errors.description
                  ? errors.description
                  : "Add enough context for quick action"}
              </span>
              <span className="text-gray-400">
                {description.length}/{limits.description}
              </span>
            </div>
          </div>

          {/* Category */}
          <div className="mb-6">
            <label
              className="block text-sm font-medium text-gray-700 mb-1"
              htmlFor="category"
            >
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, category: true }))}
              className={`w-full rounded-md border px-3 py-2 bg-white outline-none transition ${
                touched.category && errors.category
                  ? "border-red-400 focus:ring-2 focus:ring-red-200"
                  : "border-gray-300 focus:ring-2 focus:ring-[#cfe8a8]"
              }`}
            >
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c[0].toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
            {touched.category && errors.category ? (
              <p className="mt-1 text-xs text-red-500">{errors.category}</p>
            ) : (
              <p className="mt-1 text-xs text-gray-500">
                Pick the closest match
              </p>
            )}
          </div>

          {/* Media Upload */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Upload Images
              </label>
              <span className="text-xs text-gray-500">
                {uploadedUrls.length > 0
                  ? `${uploadedUrls.length} uploaded`
                  : `Up to ${limits.mediaMax} images`}
              </span>
            </div>

            {/* Dropzone */}
            <label
              className="block w-full cursor-pointer rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-6 text-center hover:border-[#90C67C] hover:bg-[#F8FFEF] transition"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dtFiles = Array.from(e.dataTransfer.files || []);
                const fakeEvent = { target: { files: dtFiles } };
                onPickFiles(fakeEvent);
              }}
            >
              <div className="flex flex-col items-center justify-center gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-7 w-7 text-gray-500"
                >
                  <path d="M3 3a2 2 0 00-2 2v6a2 2 0 002 2h3l2 2 2-2h7a2 2 0 002-2V5a2 2 0 00-2-2H3z" />
                </svg>
                <div className="text-sm text-gray-700">
                  Click to select or drag-and-drop
                </div>
                <div className="text-xs text-gray-500">
                  PNG/JPG, up to {limits.fileSizeMB}MB each
                </div>
              </div>
              <input
                ref={fileInputRef}
                className="sr-only"
                type="file"
                accept="image/*"
                multiple
                onChange={onPickFiles}
              />
            </label>

            {/* Previews */}
            {files.length > 0 && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {files.map((f, idx) => (
                  <div
                    key={idx}
                    className="relative rounded-md overflow-hidden bg-white border border-gray-200"
                  >
                    <img
                      src={URL.createObjectURL(f)}
                      alt="preview"
                      className="h-32 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-2 right-2 rounded bg-white/80 px-2 py-0.5 text-xs text-red-600 shadow hover:bg-white"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload action */}
            <UploadButton
              files={files}
              setUploadedUrls={setUploadedUrls}
              disabled={files.length === 0}
              uploaded={uploadedUrls.length > 0}
            />
            {/* Images are optional */}
          </div>

          {/* Ward information intentionally omitted for a clean experience */}

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center justify-center rounded-md bg-white px-5 py-2.5 text-gray-700 border border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex items-center justify-center rounded-md px-6 py-2.5 text-white font-medium shadow ${
                isSubmitting
                  ? "bg-gray-300 cursor-not-allowed"
                  : "bg-[#328E6E] hover:bg-[#2a7b5e]"
              }`}
            >
              {isSubmitting ? "Submitting…" : "Submit Issue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostProblem;

// Upload button component to handle Cloudinary uploads
function UploadButton({ files, setUploadedUrls, disabled, uploaded }) {
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      if (!files || files.length === 0)
        throw new Error("Select at least one image");
      const urls = [];
      for (const f of files) {
        const url = await uploadToCloudinary(f);
        urls.push(url);
      }
      return urls;
    },
    onSuccess: (urls) => {
      setUploadedUrls(urls);
      toast.success(
        `${urls.length} image${urls.length > 1 ? "s" : ""} uploaded`
      );
    },
    onError: (err) => {
      const msg = err?.message || "Failed to upload images";
      toast.error(msg);
    },
  });

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => mutate()}
        disabled={disabled || isPending || uploaded}
        className={`inline-flex items-center justify-center rounded-md px-4 py-2 text-white ${
          disabled || isPending || uploaded
            ? "bg-gray-300 cursor-not-allowed"
            : "bg-[#67AE6E] hover:bg-[#549b63]"
        }`}
      >
        {isPending ? "Uploading…" : uploaded ? "Uploaded" : "Upload Images"}
      </button>
    </div>
  );
}
