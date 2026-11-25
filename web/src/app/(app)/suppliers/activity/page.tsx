import { suppliers } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Supplier Activity": the original links to one supplier's activity page */
export default function Page() {
  return redirectToLatest("suppliers", suppliers, (id) => `/suppliers/${id}/activity`, "/suppliers");
}
