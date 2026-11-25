/* Supplier document rules shared by the upload dialog and the API (no Node imports here). */
export const DOCUMENT_CATEGORIES = ["VSA", "RFI", "API Documentation", "Compliance", "Other"] as const;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

/* extension → MIME type we accept */
export const DOCUMENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv",
  txt: "text/plain",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

export const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";
