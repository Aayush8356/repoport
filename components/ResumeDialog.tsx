"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Close, Download } from "./Icons";

export function ResumeDialog({ url, name }: { url: string; name: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Any element with [data-resume-open] opens the preview.
  useEffect(() => {
    if (!url) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest?.("[data-resume-open]")) return;
      event.preventDefault();
      setOpen(true);
      dialogRef.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [url]);

  useEffect(() => {
    document.documentElement.classList.toggle("has-dialog", open);
    return () => document.documentElement.classList.remove("has-dialog");
  }, [open]);

  if (!url) return null;

  return (
    <dialog
      ref={dialogRef}
      className="resume-dialog"
      aria-labelledby="resume-dialog-title"
      onClose={() => setOpen(false)}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <div className="resume-dialog__bar">
        <div>
          <span className="resume-dialog__kicker">Résumé preview</span>
          <h2 id="resume-dialog-title">{name}</h2>
        </div>
        <div className="resume-dialog__actions">
          <a className="btn btn--ink btn--small" href={url} download>
            <Download /> Download
          </a>
          <a className="icon-btn" href={url} target="_blank" rel="noreferrer" aria-label="Open résumé in a new tab">
            <ArrowUpRight />
          </a>
          <button type="button" className="icon-btn" onClick={() => dialogRef.current?.close()} aria-label="Close résumé preview">
            <Close />
          </button>
        </div>
      </div>

      <div className="resume-dialog__body">
        {open ? <iframe src={`${url}#view=FitH&toolbar=0&navpanes=0`} title={`${name} — résumé preview`} /> : null}
      </div>

      <div className="resume-dialog__foot">
        <span>PDF preview</span>
        <span>Use download for the original file</span>
      </div>
    </dialog>
  );
}
