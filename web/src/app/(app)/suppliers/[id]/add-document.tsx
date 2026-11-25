"use client";

/* Supplier Documents → "Add Document": upload dialog (name, type, file) posting to the documents API. */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { FieldNote, Input, Label, Select } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { DOCUMENT_CATEGORIES } from "@/lib/documents";

export function AddDocument({ supplierId }: { supplierId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setError(undefined);
    try {
      const res = await fetch(`/api/suppliers/${supplierId}/documents`, { method: "POST", body: new FormData(e.currentTarget) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? "Upload failed."); return; }
      toast.success("Document added");
      setOpen(false);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button variant="light" size="sm" onClick={() => { setError(undefined); setOpen(true); }}><Icon name="fas fa-upload mr-1" /> Add Document</Button>
      <Modal open={open} onClose={() => setOpen(false)} centered title="Add Document"
        footer={<>
          <Button variant="light" onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" form="add-document" disabled={pending}>{pending && <Icon name="fas fa-spinner fa-spin" />}Upload</Button>
        </>}>
        <form id="add-document" onSubmit={submit} className="space-y-4">
          <div>
            <Label htmlFor="doc-name">Document Name *</Label>
            <Input id="doc-name" name="name" required maxLength={160} placeholder="e.g. Vendor Service Agreement" />
          </div>
          <div>
            <Label htmlFor="doc-category">Document Type *</Label>
            <Select id="doc-category" name="category" required defaultValue="" className="custom-select">
              <option value="" disabled>Select type</option>
              {DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="doc-file">File *</Label>
            <Input id="doc-file" name="file" type="file" required accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg" className="h-auto py-1.5" />
            <FieldNote error={error} hint="PDF, Word, Excel, CSV, text or image, up to 10 MB." />
          </div>
        </form>
      </Modal>
    </>
  );
}
