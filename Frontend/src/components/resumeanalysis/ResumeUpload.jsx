/* ============================================================
   ResumeUpload Component
   ============================================================
   Purpose:
     Handles resume file upload via drag-and-drop or file browser
   
   Props:
     - onUpload  : callback function invoked when user clicks "Upload & Analyze"
     - uploading : boolean flag to disable interactions during upload
   
   State:
     - file  : the selected File object (null initially)
     - error : validation error message string
   
   Key behaviors:
     - Accepts only PDF, DOC, DOCX (up to 5MB) via react-dropzone
     - Shows selected file info (name, size) with a Remove button
     - Displays validation errors (file too large, invalid type)
     - Shows a spinner on the upload button while uploading is in progress
   ============================================================ */

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FileText, AlertCircle } from "lucide-react";
import { Button } from "../ui/button";

const ResumeUpload = ({ onUpload, uploading }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  /* onDrop: callback when files are dropped or selected via dialog.
     Rejections array contains files that failed validation (size/type).
     If valid, store the first accepted file. */
  const onDrop = useCallback((acceptedFiles, rejections) => {
    setError("");
    if (rejections.length > 0) {
      const err = rejections[0]?.errors[0];
      if (err?.code === "file-too-large") {
        setError("File too large. Maximum size is 5MB.");
      } else if (err?.code === "file-invalid-type") {
        setError("Invalid file type. Only PDF and DOCX are supported.");
      } else {
        setError(err?.message || "Invalid file.");
      }
      return;
    }
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  /* Configure react-dropzone: accept PDF/DOC/DOCX, max 5MB, single file */
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
  });

  /* handleUpload: calls the parent-provided onUpload with the selected file */
  const handleUpload = () => {
    if (!file) return;
    onUpload(file);
  };

  /* formatSize: human-readable file size (B, KB, or MB) */
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-8 shadow-sm transition hover:border-indigo-300">
      {/* Dropzone area */}
      <div {...getRootProps()} className="cursor-pointer text-center">
        <input {...getInputProps()} />
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50">
          {isDragActive ? (
            <Upload className="h-8 w-8 text-indigo-500" />
          ) : (
            <FileText className="h-8 w-8 text-indigo-400" />
          )}
        </div>
        {isDragActive ? (
          <p className="text-indigo-600 font-medium">Drop your resume here...</p>
        ) : (
          <>
            <p className="font-medium text-gray-700">
              Drag & drop your resume here
            </p>
            <p className="mt-1 text-sm text-gray-500">
              or click to browse files
            </p>
            <p className="mt-2 text-xs text-gray-400">
              Supports PDF, DOCX (Max 5MB)
            </p>
          </>
        )}
      </div>

      {/* Selected file info card */}
      {file && (
        <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                <FileText className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {file.name}
                </p>
                <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
              </div>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setFile(null)}
            >
              Remove
            </Button>
          </div>
        </div>
      )}

      {/* Validation error message */}
      {error && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Upload button (disabled until a file is selected or during upload) */}
      <Button
        className="mt-6 w-full bg-indigo-600 py-6 text-base hover:bg-indigo-700 disabled:opacity-50"
        disabled={!file || uploading}
        onClick={handleUpload}
      >
        {uploading ? (
          <span className="flex items-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Uploading...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload & Analyze Resume
          </span>
        )}
      </Button>
    </div>
  );
};

export default ResumeUpload;
