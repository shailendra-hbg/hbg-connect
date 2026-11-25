import { suppliers } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "API Configuration": the original links to one supplier's API configuration page */
export default function Page() {
  return redirectToLatest("suppliers", suppliers, (id) => `/suppliers/${id}/credentials`, "/suppliers");
}
