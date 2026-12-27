// Tailwind class lists that several components share, so each is written only once
export const wrap = 'mx-auto w-[min(1180px,100%-2rem)]';
export const page = `${wrap} min-h-[70vh] pt-6 pb-12`;
export const narrow = 'mx-auto w-[min(860px,100%-2rem)] min-h-[70vh] pt-6 pb-12';
export const empty = 'px-4 py-12 text-center';
export const emptyPage = `${wrap} ${empty}`;
export const row = 'flex flex-wrap items-center justify-between gap-4';
export const group = 'flex flex-wrap items-center gap-2';
export const muted = 'text-muted';
export const eyebrow = 'font-semibold uppercase tracking-[.14em] text-accent';
export const panel = 'mb-4 rounded-panel border border-line bg-card p-[1.3rem]';
export const logo = 'leading-[1.15] font-display text-[1.45rem] font-extrabold';
export const summaryImg = 'mb-[.8rem] h-40 w-full rounded-[14px] object-cover';

const btnBase = 'inline-block leading-[normal] rounded-full border-[1.5px] text-center font-semibold hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45';
const size = 'px-[1.4rem] py-[.7rem] text-[.95rem]';
const small = 'px-[.95rem] py-[.35rem] text-[.85rem]';
export const btn = `${btnBase} ${size} border-brand bg-brand text-white`;
export const btnAccent = `${btnBase} ${size} border-accent bg-accent text-white`;
export const btnSmall = `${btnBase} ${small} border-brand bg-brand text-white`;
export const btnGhostSmall = `${btnBase} ${small} border-brand bg-transparent text-brand`;
export const block = 'mt-[.9rem] mb-2 block w-full';

export const pill = 'leading-[normal] rounded-xl border-[1.5px] px-[.8rem] py-[.45rem] text-[.88rem] font-semibold disabled:cursor-not-allowed disabled:opacity-40';
export const pillState = (on) => (on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink');

export const tabs = 'mt-[.6rem] mb-[1.2rem] flex flex-wrap gap-[.4rem]';
export const tab = (on) => `border-b-[3px] px-[.7rem] py-[.4rem] text-[.95rem] font-semibold ${on ? 'border-accent text-ink' : 'border-transparent text-muted'}`;

export const overlay = 'fixed inset-0 z-30 grid place-items-center overflow-auto bg-ink/55 p-4';
export const modal = 'relative w-[min(420px,100%)] rounded-[28px] bg-cream p-8';
export const errorText = 'text-[.9rem] text-[#a3321b]';

const STATUS_COLORS = {
  confirmed: 'bg-[#dff1e6] text-[#0d6b45]', approved: 'bg-[#dff1e6] text-[#0d6b45]',
  pending: 'bg-[#fff0cc] text-[#8a5a00]', completed: 'bg-[#e0ecfb] text-[#1d4e8f]',
  cancelled: 'bg-[#fde2dc] text-[#a3321b]', rejected: 'bg-[#fde2dc] text-[#a3321b]', suspended: 'bg-[#fde2dc] text-[#a3321b]',
};
export const statusBadge = (s) => `inline-block rounded-full px-[.7rem] py-[.1rem] align-middle text-[.75rem] font-semibold capitalize ${STATUS_COLORS[s] || 'bg-[#eee]'}`;
