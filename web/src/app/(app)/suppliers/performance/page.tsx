import { suppliers } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Performance": the original links to one supplier's performance page */
export default function Page() {
  return redirectToLatest("suppliers", suppliers, (id) => `/suppliers/${id}/performance`, "/suppliers");
}
