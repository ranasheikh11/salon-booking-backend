export function getDhakaDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

export function maskPhone(phone = '') {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 3)}*****${phone.slice(-3)}`;
}
