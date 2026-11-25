import { projects } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Supplier Allocation": opens the most recently updated project */
export default function Page() {
  return redirectToLatest("projects", projects, (id) => `/projects/${id}/allocation`, "/projects");
}
