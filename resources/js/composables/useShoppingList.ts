import type { ActiveShoppingList, ShoppingItem, ShopSummary } from '@/types';
import { toggle as toggleItemRoute } from '@routes/items/index';
import { poll as pollShopRoute } from '@routes/shop/index';
import { computed, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

export interface ActiveShopMeta {
    id: number;
    name: string;
    slug: string;
    icon: string;
    color: string;
    use_aisles: boolean;
}

export interface ItemAisleGroup {
    key: string;
    label: string | null;
    sort: number;
    items: ShoppingItem[];
    remainingCount: number;
    checkedCount: number;
}

/**
 * Read Laravel's live XSRF-TOKEN cookie (always fresh across Inertia navigations),
 * falling back to the meta csrf-token tag.
 */
export function getXsrfHeaders(): Record<string, string> {
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
    if (match?.[1]) {
        return { 'X-XSRF-TOKEN': decodeURIComponent(match[1]) };
    }
    const meta = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
    return meta ? { 'X-CSRF-TOKEN': meta } : {};
}

export function groupItemsByAisle(items: ShoppingItem[], useAisles: boolean): ItemAisleGroup[] {
    if (!useAisles) {
        const remainingCount = items.filter((i) => !i.is_checked).length;
        return [
            {
                key: 'all',
                label: null,
                sort: 0,
                items,
                remainingCount,
                checkedCount: items.length - remainingCount,
            },
        ];
    }

    const groups = new Map<string, ItemAisleGroup>();
    for (const item of items) {
        const key = item.shop_category_id ? `cat-${item.shop_category_id}` : 'uncategorized';
        const label = item.category_name || 'Other';
        const sort = item.shop_category_id ? item.category_sort_order : 99999;

        let group = groups.get(key);
        if (!group) {
            group = { key, label, sort, items: [], remainingCount: 0, checkedCount: 0 };
            groups.set(key, group);
        }
        group.items.push(item);
        if (item.is_checked) {
            group.checkedCount++;
        } else {
            group.remainingCount++;
        }
    }

    return Array.from(groups.values()).sort((a, b) => a.sort - b.sort || (a.label ?? '').localeCompare(b.label ?? ''));
}

export function useShoppingList(
    shopsProp: Ref<ShopSummary[]>,
    activeShopProp: Ref<ActiveShopMeta>,
    activeListProp: Ref<ActiveShoppingList>,
    options?: {
        isPaused?: () => boolean;
        onShopChange?: () => void;
    },
) {
    const localItems = ref<ShoppingItem[]>([...activeListProp.value.items]);
    const localShops = ref<ShopSummary[]>([...shopsProp.value]);
    const lastUpdatedAt = ref<string | null>(activeListProp.value.updated_at ?? null);
    const inFlightToggles = new Set<number>();

    watch(activeListProp, (next) => {
        localItems.value = [...next.items];
        lastUpdatedAt.value = next.updated_at ?? null;
    });

    watch(shopsProp, (next) => {
        localShops.value = [...next];
    });

    watch(
        () => activeShopProp.value.id,
        () => {
            inFlightToggles.clear();
            options?.onShopChange?.();
        },
    );

    const remainingItems = computed(() => localItems.value.filter((i) => !i.is_checked));
    const checkedItems = computed(() => localItems.value.filter((i) => i.is_checked));
    const totalCount = computed(() => localItems.value.length);
    const progressPercent = computed(() => {
        if (totalCount.value === 0) return 0;
        return Math.round((checkedItems.value.length / totalCount.value) * 100);
    });

    const groupedAllItems = computed(() => groupItemsByAisle(localItems.value, activeShopProp.value.use_aisles));
    const groupedRemaining = computed(() => groupItemsByAisle(remainingItems.value, activeShopProp.value.use_aisles));

    function updateShopBadgeDelta(shopId: number, remainingDelta: number, checkedDelta: number) {
        localShops.value = localShops.value.map((s) =>
            s.id === shopId
                ? {
                      ...s,
                      remaining_count: Math.max(0, s.remaining_count + remainingDelta),
                      checked_count: Math.max(0, s.checked_count + checkedDelta),
                  }
                : s,
        );
    }

    async function toggleItem(item: ShoppingItem) {
        const nextState = !item.is_checked;
        const prevState = item.is_checked;

        item.is_checked = nextState;
        updateShopBadgeDelta(activeShopProp.value.id, nextState ? -1 : 1, nextState ? 1 : -1);
        inFlightToggles.add(item.id);

        try {
            const res = await fetch(toggleItemRoute.url(item.id), {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...getXsrfHeaders(),
                },
                body: JSON.stringify({ is_checked: nextState }),
            });

            if (!res.ok) {
                throw new Error(`Toggle failed (${res.status})`);
            }
            const data = await res.json();
            item.is_checked = Boolean(data.is_checked);
            item.checked_at = data.checked_at ?? null;
            item.checked_by_name = data.checked_by_name ?? null;
            if (data.updated_at) {
                lastUpdatedAt.value = data.updated_at;
            }
        } catch {
            item.is_checked = prevState;
            updateShopBadgeDelta(activeShopProp.value.id, nextState ? 1 : -1, nextState ? -1 : 1);
        } finally {
            inFlightToggles.delete(item.id);
        }
    }

    // Screen Wake Lock with automatic re-acquire on returning to the PWA
    const wakeLockSupported = ref(false);
    const wakeLockDesired = ref(false);
    const wakeLockActive = ref(false);
    let wakeLockSentinel: WakeLockSentinel | null = null;

    async function acquireWakeLock() {
        if (!('wakeLock' in navigator) || document.hidden) return;
        try {
            wakeLockSentinel = await navigator.wakeLock.request('screen');
            wakeLockActive.value = true;
            wakeLockSentinel.addEventListener('release', () => {
                wakeLockActive.value = false;
            });
        } catch {
            wakeLockActive.value = false;
        }
    }

    async function toggleWakeLock() {
        if (!('wakeLock' in navigator)) return;
        if (wakeLockDesired.value) {
            wakeLockDesired.value = false;
            if (wakeLockSentinel) {
                await wakeLockSentinel.release().catch(() => {});
                wakeLockSentinel = null;
            }
            wakeLockActive.value = false;
            return;
        }

        wakeLockDesired.value = true;
        await acquireWakeLock();
    }

    function handleVisibilityChange() {
        if (!document.hidden && wakeLockDesired.value && !wakeLockActive.value) {
            acquireWakeLock();
        }
    }

    // Lean background polling (12s) — only updates localItems when updated_at actually changed
    let pollTimer: number | null = null;

    async function pollNow() {
        if (document.hidden || inFlightToggles.size > 0 || options?.isPaused?.()) {
            return;
        }

        try {
            const res = await fetch(pollShopRoute.url(activeShopProp.value.id), {
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!res.ok) return;
            const data = await res.json();
            if (inFlightToggles.size > 0 || options?.isPaused?.()) return;

            const incomingUpdatedAt: string | null = data.activeList?.updated_at ?? null;
            if (
                data.activeList?.items &&
                (incomingUpdatedAt !== lastUpdatedAt.value || data.activeList.items.length !== localItems.value.length)
            ) {
                localItems.value = data.activeList.items;
                lastUpdatedAt.value = incomingUpdatedAt;
            }

            if (data.shopCounts) {
                let changed = false;
                const nextShops = localShops.value.map((s) => {
                    const counts = data.shopCounts[s.id];
                    if (
                        counts &&
                        (counts.remaining_count !== s.remaining_count || counts.checked_count !== s.checked_count)
                    ) {
                        changed = true;
                        return { ...s, remaining_count: counts.remaining_count, checked_count: counts.checked_count };
                    }
                    return s;
                });
                if (changed) {
                    localShops.value = nextShops;
                }
            }
        } catch {
            // ignore transient offline errors
        }
    }

    onMounted(() => {
        wakeLockSupported.value = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
        document.addEventListener('visibilitychange', handleVisibilityChange);
        pollTimer = window.setInterval(pollNow, 12000);
    });

    onBeforeUnmount(() => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        if (pollTimer !== null) {
            clearInterval(pollTimer);
        }
        if (wakeLockSentinel) {
            wakeLockSentinel.release().catch(() => {});
        }
    });

    return {
        localItems,
        localShops,
        lastUpdatedAt,
        remainingItems,
        checkedItems,
        totalCount,
        progressPercent,
        groupedAllItems,
        groupedRemaining,
        updateShopBadgeDelta,
        toggleItem,
        wakeLockSupported,
        wakeLockActive,
        toggleWakeLock,
    };
}
