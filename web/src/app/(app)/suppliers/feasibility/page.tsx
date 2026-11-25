import { suppliers } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Feasibility": the original links to one supplier's feasibility page */
export default function Page() {
  return redirectToLatest("suppliers", suppliers, (id) => `/suppliers/${id}/feasibility`, "/suppliers");
}
