import type { ProjectStatus } from "../projects/types";

const statusLabels: Readonly<Record<ProjectStatus, string>> = {
  active: "Active",
  building: "Building",
  paused: "Paused",
  archived: "Archived",
};

export function StatusMark({ status }: { readonly status: ProjectStatus }) {
  return (
    <span className={`status-mark status-mark--${status}`}>
      <span className="status-mark__dot" aria-hidden="true" />
      {statusLabels[status]}
    </span>
  );
}
