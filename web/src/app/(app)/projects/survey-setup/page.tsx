import { projects } from "@/db";
import { redirectToLatest } from "@/lib/latest";

/* sidebar "Survey Setup": opens the most recently updated record */
export default function Page() {
  return redirectToLatest("projects", projects, (id) => `/projects/${id}/surveys`, "/projects");
}
