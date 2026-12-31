import {
  ACTIVITY_TYPE_META,
  ActivityType,
  CUSTOMER_STATUS_META,
  CustomerStatus,
  DEAL_STAGE_META,
  DealStage,
} from "@/lib/format";

export function CustomerStatusBadge({ status }: { status: CustomerStatus }) {
  const meta = CUSTOMER_STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function DealStageBadge({ stage }: { stage: DealStage }) {
  const meta = DEAL_STAGE_META[stage];
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function ActivityTypeBadge({ type }: { type: ActivityType }) {
  const meta = ACTIVITY_TYPE_META[type];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
