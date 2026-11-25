import { projects } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Project Reports": opens the most recently updated project's report */
export default function Page() {
  return redirectToLatest("projects", projects, (id) => `/projects/${id}/report`, "/projects");
}
