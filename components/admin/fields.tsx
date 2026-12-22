"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Trash, Upload } from "@/components/Icons";

type FieldProps = {
  label: string;
  htmlFor?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
};

export function Field({ label, htmlFor, hint, wide, children }: FieldProps) {
  return (
    <div className={`admin-field${wide ? " admin-field--wide" : ""}`}>
      <label className="admin-field__label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint ? <p className="admin-field__hint">{hint}</p> : null}
    </div>
  );
}

type ListInputProps = {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  rows?: number;
  mode: "lines" | "commas";
};

/**
 * A textarea that edits a string list. It keeps its own draft text while
 * focused so pressing Enter (or typing a comma) never fights the caret.
 */
export function ListInput({ id, value, onChange, placeholder, rows = 4, mode }: ListInputProps) {
  const [text, setText] = useState(value.join(mode === "lines" ? "\n" : ", "));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(value.join(mode === "lines" ? "\n" : ", "));
  }, [value, focused, mode]);

  function split(raw: string) {
    return raw
      .split(mode === "lines" ? /\n/ : /[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return (
    <textarea
      id={id}
      className="textarea"
      rows={rows}
      value={text}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        setText(value.join(mode === "lines" ? "\n" : ", "));
      }}
      onChange={(event) => {
        setText(event.target.value);
        onChange(split(event.target.value));
      }}
    />
  );
}

type UploadButtonProps = {
  kind: "resume" | "image";
  accept: string;
  label: string;
  onUploaded: (url: string) => void;
};

export function UploadButton({ kind, accept, label, onUploaded }: UploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", kind);
      const response = await fetch("/api/upload", { method: "POST", body });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Upload failed. Please try again.");
      onUploaded(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="upload-control">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="visually-hidden"
        onChange={handleFile}
        aria-label={label}
        tabIndex={-1}
      />
      <button type="button" className="admin-btn admin-btn--small" onClick={() => inputRef.current?.click()} disabled={busy}>
        <Upload /> {busy ? "Uploading…" : label}
      </button>
      {error ? (
        <span className="upload-control__error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

type ItemActionsProps = {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  itemName: string;
};

export function ItemActions({ index, total, onMoveUp, onMoveDown, onRemove, itemName }: ItemActionsProps) {
  return (
    <div className="item-actions">
      <button type="button" className="icon-action" onClick={onMoveUp} disabled={index === 0} aria-label={`Move ${itemName} up`} title="Move up">
        <ChevronUp />
      </button>
      <button type="button" className="icon-action" onClick={onMoveDown} disabled={index === total - 1} aria-label={`Move ${itemName} down`} title="Move down">
        <ChevronDown />
      </button>
      <button type="button" className="icon-action icon-action--danger" onClick={onRemove} aria-label={`Remove ${itemName}`} title="Remove">
        <Trash />
      </button>
    </div>
  );
}
