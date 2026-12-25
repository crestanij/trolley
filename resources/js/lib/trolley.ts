import {
    Apple,
    Beef,
    Coffee,
    Gift,
    Hammer,
    PawPrint,
    Pill,
    ShoppingBasket,
    ShoppingCart,
    Sparkles,
    Store,
    Wrench,
    type LucideIcon,
} from '@lucide/vue';

export const SHOP_ICON_MAP: Record<string, LucideIcon> = {
    'shopping-cart': ShoppingCart,
    'shopping-basket': ShoppingBasket,
    store: Store,
    hammer: Hammer,
    pill: Pill,
    beef: Beef,
    apple: Apple,
    coffee: Coffee,
    'paw-print': PawPrint,
    wrench: Wrench,
    gift: Gift,
    sparkles: Sparkles,
};

export function resolveShopIcon(name?: string | null): LucideIcon {
    if (name && name in SHOP_ICON_MAP) {
        return SHOP_ICON_MAP[name];
    }
    return ShoppingCart;
}

export interface ShopColorTokens {
    pillActive: string;
    badge: string;
    iconBg: string;
    progressBar: string;
    swatch: string;
    hex: string;
}

export const SHOP_COLOR_MAP: Record<string, ShopColorTokens> = {
    emerald: {
        pillActive: 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20',
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
        iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
        progressBar: 'bg-emerald-500',
        swatch: 'bg-emerald-500',
        hex: '#10b981',
    },
    sky: {
        pillActive: 'bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-600/20',
        badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
        iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
        progressBar: 'bg-sky-500',
        swatch: 'bg-sky-500',
        hex: '#0ea5e9',
    },
    amber: {
        pillActive: 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-600/20',
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
        iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
        progressBar: 'bg-amber-500',
        swatch: 'bg-amber-500',
        hex: '#f59e0b',
    },
    rose: {
        pillActive: 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-600/20',
        badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
        iconBg: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
        progressBar: 'bg-rose-500',
        swatch: 'bg-rose-500',
        hex: '#f43f5e',
    },
    violet: {
        pillActive: 'bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-600/20',
        badge: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
        iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
        progressBar: 'bg-violet-500',
        swatch: 'bg-violet-500',
        hex: '#8b5cf6',
    },
    orange: {
        pillActive: 'bg-orange-600 text-white border-orange-600 shadow-sm shadow-orange-600/20',
        badge: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
        iconBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
        progressBar: 'bg-orange-500',
        swatch: 'bg-orange-500',
        hex: '#f97316',
    },
    teal: {
        pillActive: 'bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-600/20',
        badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300',
        iconBg: 'bg-teal-500/15 text-teal-600 dark:text-teal-400',
        progressBar: 'bg-teal-500',
        swatch: 'bg-teal-500',
        hex: '#14b8a6',
    },
    slate: {
        pillActive: 'bg-slate-700 text-white border-slate-700 dark:bg-slate-200 dark:text-slate-900 shadow-sm',
        badge: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
        iconBg: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
        progressBar: 'bg-slate-500',
        swatch: 'bg-slate-500',
        hex: '#64748b',
    },
};

export function resolveShopColor(color?: string | null): ShopColorTokens {
    if (color && color in SHOP_COLOR_MAP) {
        return SHOP_COLOR_MAP[color];
    }
    return SHOP_COLOR_MAP.emerald;
}

export function formatShortDate(iso?: string | null): string {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    }).format(d);
}
