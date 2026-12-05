
"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, FileText, X } from "lucide-react";

import { useUploadThing } from "@/lib/uploadthing-client";

interface FileUploaderProps {
  taskId: string;
  onUploadComplete: () => void;
}

const MAX_FILES = 5;
const MAX_IMAGE_PDF_SIZE = 4 * 1024 * 1024;
const MAX_TEXT_SIZE = 64 * 1024;

function validateFiles(files: File[]) {
  if (files.length === 0) {
    return "Please select at least one file.";
  }

  if (files.length > MAX_FILES) {
    return "You can upload a maximum of 5 files at a time.";
  }

  for (const file of files) {
    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";
    const isText = file.type === "text/plain";

    if (!isImage && !isPdf && !isText) {
      return `${file.name}: File type not supported.`;
    }

    const maxSize = isText
      ? MAX_TEXT_SIZE
      : MAX_IMAGE_PDF_SIZE;

    if (file.size === 0 || file.size > maxSize) {
      return `${file.name}: File size exceeds the allowed limit.`;
    }
  }

  return null;
}

function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUploader({
  taskId,
  onUploadComplete,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState(0);

  const { startUpload, isUploading } = useUploadThing(
    "taskAttachment",
    {
      onClientUploadComplete: () => {
        toast.success("Attachments uploaded successfully.");
        setFiles([]);
        setProgress(0);

        if (inputRef.current) {
          inputRef.current.value = "";
        }

        onUploadComplete();
      },

      onUploadError: (error) => {
        toast.error(error.message || "Upload failed.");
        setProgress(0);
      },

      onUploadProgress: (value) => {
        setProgress(value);
      },
    }
  );

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);

    const validationError = validateFiles(selectedFiles);

    if (validationError) {
      toast.error(validationError);
      event.target.value = "";
      return;
    }

    setFiles(selectedFiles);
  }

  async function handleUpload() {
    const validationError = validateFiles(files);

    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      await startUpload(files, { taskId });
    } catch {
      toast.error("Unable to upload files.");
    }
  }

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-lg border-2 border-dashed border-slate-300 p-5 text-center">
        <Upload className="mx-auto h-8 w-8 text-slate-400" />

        <p className="mt-2 text-sm font-medium text-slate-700">
          Select files to attach
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Images, PDF and TXT. Maximum 5 files.
        </p>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,.pdf,.txt"
          disabled={isUploading}
          onChange={handleFileChange}
          className="mt-4 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100 disabled:opacity-50"
        />
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          {files.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-5 w-5 shrink-0 text-slate-500" />

                <div className="min-w-0">
                  <p className="break-all text-sm font-medium text-slate-800">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isUploading}
                onClick={() =>
                  setFiles((current) =>
                    current.filter((_, i) => i !== index)
                  )
                }
                className="text-slate-400 hover:text-red-600 disabled:opacity-50"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}

          {isUploading && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span>Uploading...</span>
                <span>{Math.round(progress)}%</span>
              </div>

              <div
                className="h-2 overflow-hidden rounded-full bg-slate-200"
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-blue-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleUpload}
            disabled={isUploading || files.length === 0}
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? "Uploading..." : "Upload Attachments"}
          </button>
        </div>
      )}
    </div>
  );
}
