export const AGE_GROUPS = [
  { value: "Baby", label: "Под 1 година" },
  { value: "Young", label: "1–3 години" },
  { value: "Adult", label: "4–7 години" },
  { value: "Senior", label: "8+ години" },
];

const GENDER_LABELS = {
  Female: "Женски",
  Male: "Мъжки",
};

const SIZE_LABELS = {
  Small: "Малък",
  Medium: "Среден",
  Large: "Голям",
};

export function ageGroup(age) {
  if (age < 1) return "Baby";
  if (age <= 3) return "Young";
  if (age <= 7) return "Adult";
  return "Senior";
}

export function formatAge(age) {
  if (age < 1) return "Под 1 година";
  const mod10 = age % 10;
  const mod100 = age % 100;
  const word = mod10 === 1 && mod100 !== 11 ? "година" : "години";
  return `${age} ${word}`;
}

export function genderLabel(gender) {
  return GENDER_LABELS[gender] || gender;
}

export function sizeLabel(size) {
  return SIZE_LABELS[size] || size;
}

export function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("bg-BG", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

function countLabel(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

export function timeAgo(value) {
  if (!value) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "току-що";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `преди ${countLabel(minutes, "минута", "минути")}`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `преди ${countLabel(hours, "час", "часа")}`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `преди ${countLabel(days, "ден", "дни")}`;

  const months = Math.floor(days / 30);
  if (months < 12) return `преди ${countLabel(months, "месец", "месеца")}`;

  const years = Math.floor(months / 12);
  return `преди ${countLabel(years, "година", "години")}`;
}

export function initials(firstName = "", lastName = "") {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "?";
}

export function fullName(user) {
  if (!user) return "";
  return `${user.firstName || ""} ${user.lastName || ""}`.trim();
}
