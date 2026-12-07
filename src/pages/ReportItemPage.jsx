import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createItem } from "../services/itemService";
import { uploadImage } from "../services/cloudinaryService";
import { useAuth } from "../features/auth/context/AuthContext";
import Icon from "../components/ui/Icon";
import { CATEGORIES, LOCATIONS } from "../utils/constants";

// Image rules: JPG/JPEG/PNG/WebP only, 5 MB max
const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const initialForm = {
  itemName: "",
  category: "",
  description: "",
  location: "",
  specificLocation: "",
  date: new Date().toISOString().split("T")[0],
};

export default function ReportItemPage() {
  const { currentUser } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imageURL, setImageURL] = useState(null);
  const [imageError, setImageError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(null); // null = not uploading

  // Clean up the object URL when leaving the page
  useEffect(() => {
    return () => {
      if (imageURL) URL.revokeObjectURL(imageURL);
    };
  }, [imageURL]);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    setImageError("");

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Please upload a JPG, PNG or WebP image.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    if (imageURL) URL.revokeObjectURL(imageURL);
    setImageFile(file);
    setImageURL(URL.createObjectURL(file));
  };

  const handleImageRemove = () => {
    if (imageURL) URL.revokeObjectURL(imageURL);
    setImageFile(null);
    setImageURL(null);
    ["picture", "camera"].forEach((id) => {
      const input = document.getElementById(id);
      if (input) input.value = "";
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setSubmitError("");
  };

  const validate = () => {
    const newErrors = {};
    const today = new Date().toISOString().split("T")[0];

    if (form.itemName.trim().length < 2) newErrors.itemName = "Please enter the item name.";
    if (!form.category) newErrors.category = "Please select a category.";
    if (form.description.trim().length < 20)
      newErrors.description = "Please describe the item (at least 20 characters).";
    if (!form.location) newErrors.location = "Please select where it was found.";
    if (!form.date || form.date > today)
      newErrors.date = "Please choose a valid date (not in the future).";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(null);
    setSubmitError("");

    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    if (!currentUser) {
      setSubmitError("You must be signed in to report an item. Please login or register first.");
      return;
    }

    setLoading(true);
    try {
      // Upload image to Cloudinary first (if one was selected)
      let imageUrl = "";
      if (imageFile) {
        setUploadProgress(0);
        imageUrl = await uploadImage(imageFile, (percent) =>
          setUploadProgress(percent)
        );
        setUploadProgress(null);
      }

      const id = await createItem({
        itemName: form.itemName.trim(),
        category: form.category,
        description: form.description.trim(),
        location: form.location,
        specificLocation: form.specificLocation.trim(),
        date: form.date,
        imageUrl,
        userId: currentUser.uid,
        userName: currentUser.displayName || "Anonymous",
      });
      setSuccess({ id, name: form.itemName.trim() });
      setForm({ ...initialForm, date: new Date().toISOString().split("T")[0] });
      handleImageRemove();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setUploadProgress(null);
      setSubmitError(
        err?.message || "Failed to submit the report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClasses = (hasError) =>
    `input ${hasError ? "border-red-500" : ""}`;

  return (
    <section className="mx-auto max-w-[820px] px-6 pb-12 pt-16">
      <div className="mx-auto mb-8 max-w-[640px] text-center">
        <span className="mb-2.5 inline-block text-[13px] font-bold uppercase tracking-widest text-secondary">
          New Report
        </span>
        <h2 className="text-3xl">Report an Item</h2>
        <p className="mt-3 text-gray-500">
          Found someone's belonging? Fill in the details below so it can be
          matched and returned to its owner.
        </p>
      </div>

      {!currentUser && (
        <div className="mb-6 flex items-center gap-3 rounded-btn border border-amber-200 bg-orange-50 px-5 py-3.5 text-[14.5px] font-medium text-amber-700">
          <Icon name="info" className="h-5 w-5 shrink-0" />
          <span>
            <b>Sign in required:</b> you must be logged in to submit a report.{" "}
            <Link to="/login" className="underline">Login</Link> or{" "}
            <Link to="/register" className="underline">register</Link> first.
          </span>
        </div>
      )}

      <div className="rounded-card border border-gray-200 bg-white p-6 shadow-md2 md:p-[38px]">
        {success && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-btn border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-[14.5px] font-medium text-emerald-700">
            <Icon name="found" className="h-5 w-5 shrink-0" />
            <span>
              <b>Report submitted successfully!</b> Your found item "
              {success.name}" has been listed.{" "}
              <Link to={`/items/${success.id}`} className="underline">
                View it here →
              </Link>
            </span>
          </div>
        )}
        {submitError && (
          <div role="alert" className="mb-6 flex items-start gap-3 rounded-btn border border-red-200 bg-red-50 px-5 py-3.5 text-[14.5px] font-medium text-red-600">
            <Icon name="info" className="h-5 w-5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
          <div className="grid grid-cols-1 gap-x-[22px] gap-y-5 sm:grid-cols-2">
            {/* Item name */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Item Name <span className="text-red-600">*</span>
              </label>
              <input className={inputClasses(errors.itemName)} type="text" name="itemName"
                placeholder="e.g. Black water bottle" maxLength={80}
                value={form.itemName} onChange={handleChange} />
              {errors.itemName && <p className="mt-1 text-xs text-red-600">{errors.itemName}</p>}
            </div>

            {/* Category */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Category <span className="text-red-600">*</span>
              </label>
              <select className={inputClasses(errors.category)} name="category"
                value={form.category} onChange={handleChange}>
                <option value="">Select a category…</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category}</p>}
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Description <span className="text-red-600">*</span>
              </label>
              <textarea className={inputClasses(errors.description)} name="description"
                placeholder="Describe the item: colour, brand, distinguishing marks, contents… (min. 20 characters)"
                maxLength={800} rows={4}
                value={form.description} onChange={handleChange} />
              <small className="mt-1 block text-xs text-gray-500">
                The more detail you give, the easier it is to match and verify.
              </small>
              {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
            </div>

            {/* Location */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Location <span className="text-red-600">*</span>
              </label>
              <select className={inputClasses(errors.location)} name="location"
                value={form.location} onChange={handleChange}>
                <option value="">Select a location…</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
            </div>

            {/* Specific location */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Specific Location <span className="font-normal text-gray-500">(optional)</span>
              </label>
              <input className="input" type="text" name="specificLocation"
                placeholder="e.g. 2nd floor, near silent study zone" maxLength={120}
                value={form.specificLocation} onChange={handleChange} />
            </div>

            {/* Date */}
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Date Found <span className="text-red-600">*</span>
              </label>
              <input className={inputClasses(errors.date)} type="date" name="date"
                max={new Date().toISOString().split("T")[0]}
                value={form.date} onChange={handleChange} />
              {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
            </div>

            {/* Contact removed — buyers contact reporters through Findora messages */}

            {/* Image upload (validation logic from teammate's script.js) */}
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-semibold text-primary">
                Upload Item Picture{" "}
                <span className="font-normal text-gray-500">(optional)</span>
              </label>

              {!imageURL ? (
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {/* Gallery / file selection */}
                  <label
                    htmlFor="picture"
                    className="flex cursor-pointer flex-col items-center rounded-btn border-2 border-dashed border-[#B9CDD2] bg-[#FAFDFD] px-5 py-8 text-center transition hover:border-secondary hover:bg-secondary-light"
                  >
                    <Icon name="upload" className="mx-auto mb-2.5 h-8 w-8 text-secondary" />
                    <p className="text-sm text-gray-500">
                      <strong className="text-secondary">Choose from gallery</strong>
                      <br />
                      JPG, PNG or WebP, up to 5 MB
                    </p>
                    <input
                      id="picture"
                      type="file"
                      accept="image/jpeg, image/png, image/webp"
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                  </label>

                  {/* Camera capture (native mobile camera via capture attribute) */}
                  <label
                    htmlFor="camera"
                    className="flex cursor-pointer flex-col items-center rounded-btn border-2 border-dashed border-[#B9CDD2] bg-[#FAFDFD] px-5 py-8 text-center transition hover:border-secondary hover:bg-secondary-light"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-2.5 h-8 w-8 text-secondary" aria-hidden="true">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    <p className="text-sm text-gray-500">
                      <strong className="text-secondary">Take a photo</strong>
                      <br />
                      Opens your camera on mobile devices
                    </p>
                    <input
                      id="camera"
                      type="file"
                      accept="image/jpeg, image/png, image/webp"
                      capture="environment"
                      className="hidden"
                      onChange={handleImageSelect}
                    />
                  </label>
                </div>
              ) : (
                <div className="mt-2 flex flex-col items-start gap-3 rounded-btn bg-surface p-4">
                  <img
                    src={imageURL}
                    alt="Item preview"
                    className="h-[150px] w-[180px] rounded-lg border border-gray-300 bg-white object-contain"
                  />
                  {uploadProgress !== null && (
                    <div className="w-full">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                        <div
                          className="h-full rounded-full bg-secondary transition-all duration-200"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs font-medium text-gray-500">
                        Uploading image… {uploadProgress}%
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleImageRemove}
                    disabled={uploadProgress !== null}
                    className="rounded-md bg-red-600 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    ✕ Remove Image
                  </button>
                </div>
              )}
              {imageError && (
                <p className="mt-1.5 text-xs text-red-600">{imageError}</p>
              )}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-3.5">
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-btn bg-secondary px-[30px] py-3.5 text-base font-semibold text-white transition hover:bg-secondary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              )}
              {loading ? "Submitting…" : "Submit Report"}
            </button>
            <button
              type="button"
              onClick={() => { setForm({ ...initialForm, date: new Date().toISOString().split("T")[0] }); setErrors({}); setSubmitError(""); }}
              className="rounded-lg px-6 py-3.5 text-base font-semibold text-primary transition hover:bg-secondary-light"
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
