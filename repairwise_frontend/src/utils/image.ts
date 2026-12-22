export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export const ACCEPTED_IMAGE_INPUT =
  ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

export function validateImageFile(file: File): string | null {
  const type = (file.type || "").toLowerCase();
  const extension = file.name.includes(".") ? file.name.split(".").pop()?.toLowerCase() ?? "" : "";

  const typeAllowed = type ? ALLOWED_MIME_TYPES.has(type) : ALLOWED_EXTENSIONS.has(extension);
  if (!typeAllowed) {
    return "This file type is not supported. Upload a JPG, JPEG, PNG or WEBP image.";
  }
  if (file.size === 0) {
    return "This image file is empty. Choose another image.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "This image is larger than 10 MB. Choose a smaller image and try again.";
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Create a small JPEG preview that is safe to keep in localStorage. */
export function makeImageThumbnail(file: File, maxDimension = 640): Promise<string | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      try {
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth || 1, image.naturalHeight || 1));
        const width = Math.max(1, Math.round((image.naturalWidth || 1) * scale));
        const height = Math.max(1, Math.round((image.naturalHeight || 1) * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) {
          resolve(null);
          return;
        }
        context.fillStyle = "#F5F4EF";
        context.fillRect(0, 0, width, height);
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      } catch {
        resolve(null);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };

    image.src = objectUrl;
  });
}
