import type { LucideIcon } from '@lucide/vue';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    auth: Auth;
    flash?: {
        status?: string | null;
    };
    cloudflareAccessEnabled?: boolean;
    [key: string]: unknown;
}

export type Appearance = 'light' | 'dark' | 'system';

export interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    appearance?: Appearance;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface ShopCategoryItem {
    id: number;
    name: string;
    sort_order: number;
}

export interface ShopSummary {
    id: number;
    name: string;
    slug: string;
    icon: string;
    color: string;
    use_aisles: boolean;
    sort_order?: number;
    is_archived?: boolean;
    remaining_count: number;
    checked_count: number;
    completed_lists_count?: number;
    categories?: ShopCategoryItem[];
}

export interface ShoppingItem {
    id: number;
    name: string;
    quantity: string | null;
    note: string | null;
    shop_category_id: number | null;
    category_name: string | null;
    category_sort_order: number;
    is_checked: boolean;
    checked_at: string | null;
    checked_by_name: string | null;
    added_by_name: string | null;
    sort_order: number;
}

export interface ActiveShoppingList {
    id: number;
    shop_id: number;
    title: string | null;
    status: 'active' | 'completed';
    updated_at: string | null;
    remaining_count: number;
    checked_count: number;
    total_count: number;
    items: ShoppingItem[];
}

export interface CatalogSuggestion {
    id: number;
    name: string;
    default_category_id: number | null;
    default_category_name: string | null;
    default_quantity: string | null;
    times_added: number;
}

export interface CompletedListSummary {
    id: number;
    shop_id: number;
    shop_name: string;
    shop_icon: string;
    shop_color: string;
    title: string | null;
    notes: string | null;
    completed_at: string | null;
    completed_by_name: string | null;
    items_count: number;
    checked_count: number;
    items: {
        id: number;
        name: string;
        quantity: string | null;
        note: string | null;
        category_name: string | null;
        is_checked: boolean;
    }[];
}

export type BreadcrumbItemType = BreadcrumbItem;
