export const formatPrice = (price, purpose = 'For Sale') => {
  const numeric = Number(price) || 0;
  if (!numeric) return 'Price on request';

  if (purpose === 'For Rent') {
    return `₹${numeric.toLocaleString('en-IN')}/mo`;
  }

  if (numeric >= 10000000) {
    return `₹${(numeric / 10000000).toFixed(2)} Cr`;
  }
  if (numeric >= 100000) {
    return `₹${(numeric / 100000).toFixed(2)} Lac`;
  }
  return `₹${numeric.toLocaleString('en-IN')}`;
};

export const formatRatePerSqFt = (price, areaSqFt, purpose = 'For Sale') => {
  const p = Number(price) || 0;
  const a = Number(areaSqFt) || 0;
  if (!p || !a) return '—';
  const rate = Math.round(p / a);
  if (purpose === 'For Rent') {
    return `₹${rate.toLocaleString('en-IN')} / sq ft / mo`;
  }
  return `₹${rate.toLocaleString('en-IN')} / sq ft`;
};

export const formatShortDate = (dateInput) => {
  if (!dateInput) return '—';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

export const cleanWhatsappNumber = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '919849041200';
  return digits.length === 10 ? `91${digits}` : digits;
};
