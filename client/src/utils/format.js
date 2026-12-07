export function formatPrice(amount) {
  const num = Number(amount) || 0;
  return `Rs. ${num.toLocaleString('en-PK')}`;
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export const ORDER_STATUS_BADGES = {
  Pending: 'bg-warning text-dark',
  Confirmed: 'bg-info text-dark',
  Preparing: 'bg-primary',
  Ready: 'bg-secondary',
  Completed: 'bg-success',
  Cancelled: 'bg-danger',
};
