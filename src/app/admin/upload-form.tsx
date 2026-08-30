"use client";

import { FormEvent, useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";

export function UploadForm({ maxUploadMb }: { maxUploadMb: number }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  function onDrop(event: DragEvent) {
    event.preventDefault();
    const next = event.dataTransfer.files[0];
    if (next) {
      setFile(next);
    }
  }

  function upload() {
    if (!file) {
      return;
    }
    setPending(true);
    setError("");
    setShareUrl("");
    setProgress(0);

    const body = new FormData();
    body.set("file", file);
    if (title.trim()) {
      body.set("title", title.trim());
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      setPending(false);
      try {
        const payload = JSON.parse(xhr.responseText) as { url?: string; error?: string };
        if (xhr.status >= 200 && xhr.status < 300 && payload.url) {
          setShareUrl(payload.url);
          setFile(null);
          setTitle("");
          setProgress(100);
          router.refresh();
          return;
        }
        setError(payload.error || "Upload failed");
      } catch {
        setError("Upload failed");
      }
    };
    xhr.onerror = () => {
      setPending(false);
      setError("Network error");
    };
    xhr.send(body);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    upload();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/60 px-6 py-12 text-center hover:border-accent/60"
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.m4v"
          className="hidden"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
        <p className="font-medium">Drop an MP4, MOV, or WebM</p>
        <p className="mt-1 text-sm text-zinc-400">
          {file ? file.name : `Up to ${maxUploadMb} MB`}
        </p>
      </div>
      <input
        type="text"
        placeholder="Title (optional)"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        className="rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none ring-accent/40 focus:ring-2"
      />
      {pending ? (
        <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
        </div>
      ) : null}
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {shareUrl ? (
        <p className="rounded-xl bg-zinc-900 px-4 py-3 text-sm">
          Live at{" "}
          <a href={shareUrl} className="text-accent underline" target="_blank" rel="noreferrer">
            {shareUrl}
          </a>
        </p>
      ) : null}
      <button
        type="submit"
        disabled={!file || pending}
        className="rounded-xl bg-accent px-4 py-3 font-medium text-white disabled:opacity-50"
      >
        {pending ? `Uploading ${progress}%` : "Upload and get link"}
      </button>
    </form>
  );
}
