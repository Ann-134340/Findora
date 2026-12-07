/**
 * Cloudinary image upload (unsigned upload preset).
 *
 * Setup (once, in the Cloudinary dashboard):
 *   Settings → Upload → Upload presets → Create one:
 *     - Signing mode: Unsigned
 *     - Folder: findora/items
 *   Then put the cloud name + preset name in .env:
 *     VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
 *     VITE_CLOUDINARY_UPLOAD_PRESET=findora_items
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Upload an image file to Cloudinary.
 * @param {File} file - validated image (PNG/JPEG, ≤5MB)
 * @param {(percent: number) => void} [onProgress] - 0–100 upload progress
 * @returns {Promise<string>} the secure CDN URL of the uploaded image
 */
export async function uploadImage(file, onProgress) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      "Cloudinary is not configured. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env"
    );
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", "findora/items");

  // XMLHttpRequest (not fetch) so we get real upload progress events
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data.secure_url);
        } catch {
          reject(new Error("Unexpected Cloudinary response"));
        }
      } else {
        let msg = "Image upload failed. Please try again.";
        try {
          const err = JSON.parse(xhr.responseText);
          if (err?.error?.message) msg = err.error.message;
        } catch {}
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during image upload."));
    xhr.send(formData);
  });
}
