export function formatRelativeTime(isoDate?: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatSalaryRange(
  min?: number,
  max?: number,
  currency: string = 'USD'
): string | null {
  if (!min && !max) return null;
  const fmt = (val: number) =>
    val >= 1000 ? `$${Math.round(val / 1000)}k` : `$${val.toLocaleString()}`;
  const prefix = currency && currency !== 'USD' ? `${currency} ` : '';
  if (min && max) return `${prefix}${fmt(min)} – ${fmt(max)}`;
  if (min) return `${prefix}${fmt(min)}+`;
  if (max) return `${prefix}Up to ${fmt(max)}`;
  return null;
}

export function formatStageLabel(status: string): string {
  const labels: Record<string, string> = {
    DISCOVERED: 'Discovered',
    SAVED: 'Saved',
    PREPARING: 'Preparing',
    READY_TO_SUBMIT: 'Ready to Submit',
    SUBMITTED: 'Submitted',
    INTERVIEWING: 'Interviewing',
    OFFER: 'Offer',
    REJECTED: 'Archived',
    WITHDRAWN: 'Withdrawn',
  };
  return labels[status] || status.replace(/_/g, ' ');
}
