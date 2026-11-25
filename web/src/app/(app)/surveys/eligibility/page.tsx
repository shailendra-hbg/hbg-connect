import { surveys } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Supplier Eligibility": opens the most recently updated record */
export default function Page() {
  return redirectToLatest("surveys", surveys, (id) => `/surveys/${id}/suppliers`, "/surveys");
}
