<script setup lang="ts">
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/AppLayout.vue';
import { resolveShopColor, resolveShopIcon } from '@/lib/trolley';
import type {
    ActiveShoppingList,
    BreadcrumbItemType,
    CatalogSuggestion,
    ShopCategoryItem,
    ShoppingItem,
    ShopSummary,
} from '@/types';
import { destroy as destroyItemRoute, toggle as toggleItemRoute, update as updateItemRoute } from '@routes/items/index';
import { complete as completeListRoute } from '@routes/lists/index';
import { store as storeListItemRoute } from '@routes/lists/items/index';
import { poll as pollShopRoute, show as showShopRoute } from '@routes/shop/index';
import { index as shopsIndexRoute } from '@routes/shops/index';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import {
    Check,
    CheckCheck,
    ChevronDown,
    ChevronRight,
    Pencil,
    Plus,
    SlidersHorizontal,
    Sparkles,
    Sun,
    Trash2,
    X,
} from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

interface Props {
    shops: ShopSummary[];
    activeShop: {
        id: number;
        name: string;
        slug: string;
        icon: string;
        color: string;
        use_aisles: boolean;
    };
    activeList: ActiveShoppingList;
    categories: ShopCategoryItem[];
    catalog: CatalogSuggestion[];
}

const props = defineProps<Props>();

const breadcrumbs = computed<BreadcrumbItemType[]>(() => [
    { title: props.activeShop.name, href: showShopRoute.url(props.activeShop.id) },
]);

// Local reactive copy for instant optimistic toggling & silent polling
const localItems = ref<ShoppingItem[]>([...props.activeList.items]);
const localShops = ref<ShopSummary[]>([...props.shops]);

watch(
    () => props.activeList.items,
    (next) => {
        localItems.value = [...next];
    },
    { deep: true },
);

watch(
    () => props.shops,
    (next) => {
        localShops.value = [...next];
    },
    { deep: true },
);

const shopColor = computed(() => resolveShopColor(props.activeShop.color));
const ShopIcon = computed(() => resolveShopIcon(props.activeShop.icon));

const remainingItems = computed(() => localItems.value.filter((i) => !i.is_checked));
const checkedItems = computed(() => localItems.value.filter((i) => i.is_checked));
const totalCount = computed(() => localItems.value.length);
const progressPercent = computed(() => {
    if (totalCount.value === 0) return 0;
    return Math.round((checkedItems.value.length / totalCount.value) * 100);
});

const showInTrolley = ref(true);
const showFrequentDrawer = ref(false);
const showAddDetails = ref(false);
const inFlightToggles = new Set<number>();

// Grouped remaining items by aisle when shop.use_aisles is enabled
const groupedRemaining = computed(() => {
    if (!props.activeShop.use_aisles) {
        return [{ key: 'all', label: null as string | null, items: remainingItems.value }];
    }

    const groups = new Map<string, { key: string; label: string; sort: number; items: ShoppingItem[] }>();
    for (const item of remainingItems.value) {
        const key = item.shop_category_id ? `cat-${item.shop_category_id}` : 'uncategorized';
        const label = item.category_name || 'Other';
        const sort = item.shop_category_id ? item.category_sort_order : 99999;

        if (!groups.has(key)) {
            groups.set(key, { key, label, sort, items: [] });
        }
        groups.get(key)!.items.push(item);
    }

    return Array.from(groups.values()).sort((a, b) => a.sort - b.sort || a.label.localeCompare(b.label));
});

// Quick-add form
const addForm = useForm({
    name: '',
    quantity: '',
    note: '',
    shop_category_id: '' as string | number,
});

const addInputRef = ref<HTMLInputElement | null>(null);
const showSuggestions = ref(false);

const normalizedRemainingNames = computed(() => new Set(remainingItems.value.map((i) => i.name.trim().toLowerCase())));

const matchingSuggestions = computed(() => {
    const query = addForm.name.trim().toLowerCase();
    if (!query) return [];
    return props.catalog
        .filter((c) => c.name.toLowerCase().includes(query) && !normalizedRemainingNames.value.has(c.name.toLowerCase()))
        .slice(0, 6);
});

const frequentChips = computed(() =>
    props.catalog
        .filter((c) => !normalizedRemainingNames.value.has(c.name.toLowerCase()))
        .slice(0, 12),
);

function submitAdd() {
    const trimmed = addForm.name.trim();
    if (!trimmed) return;

    addForm
        .transform((data) => ({
            name: data.name.trim(),
            quantity: data.quantity.trim() || null,
            note: data.note.trim() || null,
            shop_category_id: data.shop_category_id ? Number(data.shop_category_id) : null,
        }))
        .post(storeListItemRoute.url(props.activeList.id), {
            preserveScroll: true,
            onSuccess: () => {
                addForm.reset('name', 'quantity', 'note');
                showSuggestions.value = false;
                addInputRef.value?.focus();
            },
        });
}

function quickAddSuggestion(suggestion: CatalogSuggestion) {
    router.post(
        storeListItemRoute.url(props.activeList.id),
        {
            name: suggestion.name,
            quantity: suggestion.default_quantity || null,
            shop_category_id: suggestion.default_category_id || null,
        },
        {
            preserveScroll: true,
            onSuccess: () => {
                addForm.name = '';
                showSuggestions.value = false;
            },
        },
    );
}

function getCsrfToken(): string {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
}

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

// Instant optimistic toggle for snappy Android tapping
async function toggleItem(item: ShoppingItem) {
    const nextState = !item.is_checked;
    const prevState = item.is_checked;

    item.is_checked = nextState;
    updateShopBadgeDelta(props.activeShop.id, nextState ? -1 : 1, nextState ? 1 : -1);
    inFlightToggles.add(item.id);

    try {
        const res = await fetch(toggleItemRoute.url(item.id), {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
                'X-Requested-With': 'XMLHttpRequest',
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
    } catch {
        // Revert optimistic update on error
        item.is_checked = prevState;
        updateShopBadgeDelta(props.activeShop.id, nextState ? 1 : -1, nextState ? -1 : 1);
    } finally {
        inFlightToggles.delete(item.id);
    }
}

// Edit item dialog
const editingItem = ref<ShoppingItem | null>(null);
const editForm = useForm({
    name: '',
    quantity: '',
    note: '',
    shop_category_id: '' as string | number,
});

function openEdit(item: ShoppingItem) {
    editingItem.value = item;
    editForm.name = item.name;
    editForm.quantity = item.quantity ?? '';
    editForm.note = item.note ?? '';
    editForm.shop_category_id = item.shop_category_id ?? '';
}

function submitEdit() {
    if (!editingItem.value) return;
    editForm
        .transform((data) => ({
            name: data.name.trim(),
            quantity: data.quantity.trim() || null,
            note: data.note.trim() || null,
            shop_category_id: data.shop_category_id ? Number(data.shop_category_id) : null,
        }))
        .patch(updateItemRoute.url(editingItem.value.id), {
            preserveScroll: true,
            onSuccess: () => {
                editingItem.value = null;
            },
        });
}

function deleteItem(item: ShoppingItem) {
    router.delete(destroyItemRoute.url(item.id), {
        preserveScroll: true,
        onSuccess: () => {
            if (editingItem.value?.id === item.id) {
                editingItem.value = null;
            }
        },
    });
}

// Complete shop dialog
const showCompleteDialog = ref(false);
const completeForm = useForm({
    carry_over_unchecked: true as boolean,
    notes: '',
});

function openCompleteDialog() {
    completeForm.carry_over_unchecked = remainingItems.value.length > 0;
    completeForm.notes = '';
    showCompleteDialog.value = true;
}

function submitComplete() {
    completeForm.post(completeListRoute.url(props.activeList.id), {
        onSuccess: () => {
            showCompleteDialog.value = false;
        },
    });
}

// Screen Wake Lock for in-store Android shopping
const wakeLockSupported = ref(false);
const wakeLockActive = ref(false);
let wakeLockSentinel: WakeLockSentinel | null = null;

async function toggleWakeLock() {
    if (!('wakeLock' in navigator)) return;
    if (wakeLockActive.value && wakeLockSentinel) {
        try {
            await wakeLockSentinel.release();
        } catch {
            // ignore
        }
        wakeLockSentinel = null;
        wakeLockActive.value = false;
        return;
    }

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

// Lightweight background polling (10s) so household members stay in sync while shopping
let pollTimer: number | null = null;

async function pollNow() {
    if (document.hidden || inFlightToggles.size > 0 || editingItem.value || showCompleteDialog.value) {
        return;
    }

    try {
        const res = await fetch(pollShopRoute.url(props.activeShop.id), {
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (inFlightToggles.size > 0) return;

        if (data.activeList?.items) {
            localItems.value = data.activeList.items;
        }
        if (data.shopCounts) {
            localShops.value = localShops.value.map((s) => {
                const counts = data.shopCounts[s.id];
                return counts
                    ? { ...s, remaining_count: counts.remaining_count, checked_count: counts.checked_count }
                    : s;
            });
        }
    } catch {
        // silent network error while offline
    }
}

onMounted(() => {
    wakeLockSupported.value = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
    pollTimer = window.setInterval(pollNow, 10000);
});

onBeforeUnmount(() => {
    if (pollTimer !== null) {
        clearInterval(pollTimer);
    }
    if (wakeLockSentinel) {
        wakeLockSentinel.release().catch(() => {});
    }
});
</script>

<template>
    <Head :title="activeShop.name" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-3 pt-3 pb-44 md:px-6 md:pt-5 md:pb-32">
            <!-- Horizontal Android-friendly Shop Switcher -->
            <div class="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 no-scrollbar md:mx-0 md:px-0">
                <Link
                    v-for="shop in localShops"
                    :key="shop.id"
                    :href="showShopRoute.url(shop.id)"
                    class="flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-all active:scale-95"
                    :class="
                        shop.id === activeShop.id
                            ? resolveShopColor(shop.color).pillActive
                            : 'border-border bg-card text-foreground hover:bg-accent'
                    "
                >
                    <component :is="resolveShopIcon(shop.icon)" class="size-4 shrink-0" />
                    <span>{{ shop.name }}</span>
                    <span
                        v-if="shop.remaining_count > 0"
                        class="inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums"
                        :class="
                            shop.id === activeShop.id
                                ? 'bg-white/25 text-white'
                                : 'bg-muted text-foreground'
                        "
                    >
                        {{ shop.remaining_count }}
                    </span>
                </Link>

                <Link
                    :href="shopsIndexRoute.url()"
                    class="flex min-h-11 shrink-0 items-center gap-1 rounded-full border border-dashed border-border px-3 py-2 text-xs font-medium text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                >
                    <Plus class="size-3.5" />
                    <span>Shop</span>
                </Link>
            </div>

            <!-- Active Shop Progress & Quick Controls Card -->
            <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex min-w-0 items-center gap-2.5">
                        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl" :class="shopColor.iconBg">
                            <component :is="ShopIcon" class="size-5" />
                        </div>
                        <div class="min-w-0">
                            <h1 class="truncate text-base font-bold leading-tight">{{ activeShop.name }}</h1>
                            <p class="text-xs text-muted-foreground">
                                <template v-if="totalCount === 0">List is empty — add items below</template>
                                <template v-else-if="remainingItems.length === 0">
                                    All {{ checkedItems.length }} items in trolley!
                                </template>
                                <template v-else>
                                    <span class="font-semibold text-foreground">{{ remainingItems.length }} left</span>
                                    <span> · {{ checkedItems.length }} in trolley</span>
                                </template>
                            </p>
                        </div>
                    </div>

                    <div class="flex shrink-0 items-center gap-1.5">
                        <Button
                            v-if="wakeLockSupported"
                            type="button"
                            size="icon"
                            :variant="wakeLockActive ? 'default' : 'outline'"
                            class="size-10 rounded-xl"
                            :class="wakeLockActive ? 'bg-amber-500 text-white hover:bg-amber-600' : ''"
                            :title="wakeLockActive ? 'Screen Awake On' : 'Keep Screen Awake while shopping'"
                            @click="toggleWakeLock"
                        >
                            <Sun class="size-4" />
                        </Button>

                        <Button
                            v-if="totalCount > 0"
                            type="button"
                            :variant="remainingItems.length === 0 ? 'default' : 'outline'"
                            class="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
                            :class="
                                remainingItems.length === 0
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                    : ''
                            "
                            @click="openCompleteDialog"
                        >
                            <CheckCheck class="size-4" />
                            <span>Complete</span>
                        </Button>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div v-if="totalCount > 0" class="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                        class="h-full rounded-full transition-all duration-300"
                        :class="shopColor.progressBar"
                        :style="{ width: `${progressPercent}%` }"
                    />
                </div>

                <!-- Frequent Staples Quick-Tap Toggle -->
                <div v-if="frequentChips.length > 0" class="mt-2.5 flex items-center justify-between">
                    <button
                        type="button"
                        class="inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                        @click="showFrequentDrawer = !showFrequentDrawer"
                    >
                        <Sparkles class="size-3.5 text-emerald-500" />
                        <span>Quick-add frequent items ({{ frequentChips.length }})</span>
                        <ChevronDown v-if="showFrequentDrawer" class="size-3.5" />
                        <ChevronRight v-else class="size-3.5" />
                    </button>
                </div>

                <div v-if="showFrequentDrawer && frequentChips.length > 0" class="mt-2 flex flex-wrap gap-1.5">
                    <button
                        v-for="chip in frequentChips"
                        :key="chip.id"
                        type="button"
                        class="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/10 active:scale-95"
                        @click="quickAddSuggestion(chip)"
                    >
                        <Plus class="size-3 text-emerald-600 dark:text-emerald-400" />
                        <span>{{ chip.name }}</span>
                    </button>
                </div>
            </div>

            <!-- Empty State -->
            <div
                v-if="totalCount === 0"
                class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center"
            >
                <div class="flex size-14 items-center justify-center rounded-2xl" :class="shopColor.iconBg">
                    <component :is="ShopIcon" class="size-7" />
                </div>
                <h2 class="mt-3 text-base font-semibold">Your {{ activeShop.name }} list is clear</h2>
                <p class="mt-1 max-w-xs text-sm text-muted-foreground">
                    Type an item in the bar below to add it, or tap frequent staples above.
                </p>
            </div>

            <!-- All Done Banner -->
            <div
                v-else-if="remainingItems.length === 0"
                class="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-7 text-center"
            >
                <div class="flex size-12 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <CheckCheck class="size-6" />
                </div>
                <h2 class="mt-3 text-base font-bold text-emerald-800 dark:text-emerald-200">Everything is in the trolley!</h2>
                <p class="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                    Mark this shop completed to archive it and start a fresh list.
                </p>
                <Button
                    type="button"
                    class="mt-4 min-h-11 gap-2 rounded-xl bg-emerald-600 px-5 text-white hover:bg-emerald-700"
                    @click="openCompleteDialog"
                >
                    <CheckCheck class="size-4" />
                    <span>Complete Shop & Start Fresh</span>
                </Button>
            </div>

            <!-- LEFT TO GET SECTION -->
            <div v-if="remainingItems.length > 0" class="space-y-3">
                <div v-for="group in groupedRemaining" :key="group.key" class="space-y-1.5">
                    <div v-if="group.label" class="flex items-center justify-between px-1 pt-1">
                        <span class="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                            {{ group.label }}
                        </span>
                        <span class="text-[11px] font-medium text-muted-foreground tabular-nums">
                            {{ group.items.length }}
                        </span>
                    </div>

                    <div class="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                        <div
                            v-for="item in group.items"
                            :key="item.id"
                            class="flex min-h-[54px] items-center gap-2 pr-1.5 transition-colors hover:bg-accent/40"
                        >
                            <!-- Main thumb-friendly tap zone to tick item off -->
                            <button
                                type="button"
                                class="flex min-h-[54px] flex-1 items-center gap-3 px-3.5 py-2.5 text-left active:bg-accent/70"
                                @click="toggleItem(item)"
                            >
                                <span
                                    class="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/45 bg-background transition-colors"
                                />
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-1.5">
                                        <span class="text-[15px] font-medium leading-snug text-foreground">
                                            {{ item.name }}
                                        </span>
                                        <span
                                            v-if="item.quantity"
                                            class="inline-flex items-center rounded-md bg-secondary px-1.5 py-0.5 text-xs font-semibold text-secondary-foreground"
                                        >
                                            {{ item.quantity }}
                                        </span>
                                    </div>
                                    <p v-if="item.note" class="mt-0.5 text-xs text-muted-foreground">
                                        {{ item.note }}
                                    </p>
                                </div>
                            </button>

                            <button
                                type="button"
                                class="flex size-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
                                title="Edit item"
                                @click.stop="openEdit(item)"
                            >
                                <Pencil class="size-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- IN TROLLEY (TICKED OFF) SECTION -->
            <div v-if="checkedItems.length > 0" class="pt-2">
                <button
                    type="button"
                    class="mb-2 flex min-h-10 w-full items-center justify-between rounded-xl px-2 text-xs font-bold tracking-wider text-muted-foreground uppercase hover:bg-accent/50"
                    @click="showInTrolley = !showInTrolley"
                >
                    <span class="flex items-center gap-1.5">
                        <ChevronDown v-if="showInTrolley" class="size-4" />
                        <ChevronRight v-else class="size-4" />
                        <span>In Trolley ({{ checkedItems.length }})</span>
                    </span>
                    <span class="text-[11px] font-normal normal-case">Tap to untick</span>
                </button>

                <div
                    v-if="showInTrolley"
                    class="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70 bg-muted/35"
                >
                    <div
                        v-for="item in checkedItems"
                        :key="item.id"
                        class="flex min-h-[48px] items-center gap-2 pr-1.5"
                    >
                        <button
                            type="button"
                            class="flex min-h-[48px] flex-1 items-center gap-3 px-3.5 py-2 text-left active:bg-accent/50"
                            @click="toggleItem(item)"
                        >
                            <span
                                class="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"
                            >
                                <Check class="size-3.5 stroke-[3]" />
                            </span>
                            <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-1.5">
                                    <span class="text-sm text-muted-foreground line-through">
                                        {{ item.name }}
                                    </span>
                                    <span
                                        v-if="item.quantity"
                                        class="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground line-through"
                                    >
                                        {{ item.quantity }}
                                    </span>
                                </div>
                                <p v-if="item.checked_by_name" class="text-[11px] text-muted-foreground/75">
                                    Ticked by {{ item.checked_by_name }}
                                </p>
                            </div>
                        </button>

                        <button
                            type="button"
                            class="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground/70 hover:bg-destructive/10 hover:text-destructive"
                            title="Remove item"
                            @click.stop="deleteItem(item)"
                        >
                            <Trash2 class="size-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- STICKY THUMB-ZONE QUICK-ADD BAR (Android-first) -->
        <div
            class="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/95 px-3 py-2.5 backdrop-blur-xl md:bottom-0 md:left-64 md:px-6 md:py-3"
        >
            <div class="mx-auto max-w-2xl">
                <!-- Smart Autocomplete Suggestions -->
                <div
                    v-if="showSuggestions && matchingSuggestions.length > 0"
                    class="mb-2 flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-2 shadow-lg"
                >
                    <button
                        v-for="s in matchingSuggestions"
                        :key="s.id"
                        type="button"
                        class="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                        @mousedown.prevent="quickAddSuggestion(s)"
                    >
                        <Plus class="size-3" />
                        <span>{{ s.name }}</span>
                        <span v-if="s.default_category_name" class="text-[10px] opacity-75">
                            · {{ s.default_category_name }}
                        </span>
                    </button>
                </div>

                <!-- Optional Details Row (Qty, Note, Aisle) -->
                <div v-if="showAddDetails" class="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <Input
                        v-model="addForm.quantity"
                        placeholder="Qty (e.g. 2x, 500g)"
                        class="h-10 text-sm"
                    />
                    <Input
                        v-model="addForm.note"
                        placeholder="Note (e.g. unsalted)"
                        class="h-10 text-sm"
                    />
                    <select
                        v-if="activeShop.use_aisles && categories.length > 0"
                        v-model="addForm.shop_category_id"
                        class="col-span-2 h-10 rounded-md border border-input bg-background px-3 text-sm sm:col-span-1"
                    >
                        <option value="">Auto aisle</option>
                        <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                            {{ cat.name }}
                        </option>
                    </select>
                </div>

                <form class="flex items-center gap-2" @submit.prevent="submitAdd">
                    <Button
                        type="button"
                        size="icon"
                        :variant="showAddDetails ? 'secondary' : 'outline'"
                        class="size-11 shrink-0 rounded-xl"
                        title="Quantity, note, or aisle"
                        @click="showAddDetails = !showAddDetails"
                    >
                        <X v-if="showAddDetails" class="size-4" />
                        <SlidersHorizontal v-else class="size-4" />
                    </Button>

                    <Input
                        ref="addInputRef"
                        v-model="addForm.name"
                        :placeholder="`Add to ${activeShop.name}...`"
                        class="h-11 flex-1 rounded-xl text-base md:text-sm"
                        autocomplete="off"
                        @focus="showSuggestions = true"
                        @blur="showSuggestions = false"
                    />

                    <Button
                        type="submit"
                        :disabled="addForm.processing || !addForm.name.trim()"
                        class="h-11 shrink-0 gap-1 rounded-xl bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-700"
                    >
                        <Plus class="size-4" />
                        <span>Add</span>
                    </Button>
                </form>
            </div>
        </div>

        <!-- Edit Item Dialog -->
        <Dialog :open="editingItem !== null" @update:open="(v) => !v && (editingItem = null)">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Item</DialogTitle>
                    <DialogDescription>Update item details or remove it from the list.</DialogDescription>
                </DialogHeader>

                <form class="space-y-4" @submit.prevent="submitEdit">
                    <div class="space-y-1.5">
                        <Label for="edit-name">Item Name</Label>
                        <Input id="edit-name" v-model="editForm.name" required class="h-11" />
                    </div>

                    <div class="grid grid-cols-2 gap-3">
                        <div class="space-y-1.5">
                            <Label for="edit-qty">Quantity</Label>
                            <Input id="edit-qty" v-model="editForm.quantity" placeholder="e.g. 2x, 1kg" class="h-11" />
                        </div>
                        <div v-if="activeShop.use_aisles && categories.length > 0" class="space-y-1.5">
                            <Label for="edit-aisle">Aisle</Label>
                            <select
                                id="edit-aisle"
                                v-model="editForm.shop_category_id"
                                class="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="">Other</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                    {{ cat.name }}
                                </option>
                            </select>
                        </div>
                    </div>

                    <div class="space-y-1.5">
                        <Label for="edit-note">Note</Label>
                        <Input id="edit-note" v-model="editForm.note" placeholder="Brand, size, ripeness..." class="h-11" />
                    </div>

                    <DialogFooter class="flex-row justify-between gap-2 sm:justify-between">
                        <Button
                            v-if="editingItem"
                            type="button"
                            variant="destructive"
                            class="min-h-11 gap-1.5"
                            @click="deleteItem(editingItem)"
                        >
                            <Trash2 class="size-4" />
                            <span>Delete</span>
                        </Button>
                        <div class="flex gap-2">
                            <Button type="button" variant="outline" class="min-h-11" @click="editingItem = null">
                                Cancel
                            </Button>
                            <Button type="submit" :disabled="editForm.processing" class="min-h-11">
                                Save
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        <!-- Complete Shop Dialog -->
        <Dialog :open="showCompleteDialog" @update:open="(v) => (showCompleteDialog = v)">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Complete {{ activeShop.name }} Shop?</DialogTitle>
                    <DialogDescription>
                        This archives the finished list to History and starts a fresh active list for {{ activeShop.name }}.
                    </DialogDescription>
                </DialogHeader>

                <form class="space-y-4" @submit.prevent="submitComplete">
                    <div
                        v-if="remainingItems.length > 0"
                        class="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5"
                    >
                        <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">
                            {{ remainingItems.length }} item(s) haven't been ticked off yet.
                        </p>
                        <label class="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
                            <input
                                v-model="completeForm.carry_over_unchecked"
                                type="checkbox"
                                class="size-5 rounded border-border accent-emerald-600"
                            />
                            <span>Carry over unchecked items to the fresh list</span>
                        </label>
                    </div>

                    <div class="space-y-1.5">
                        <Label for="complete-notes">Optional Trip Note</Label>
                        <Input
                            id="complete-notes"
                            v-model="completeForm.notes"
                            placeholder="e.g. Weekly big shop, BBQ supplies..."
                            class="h-11"
                        />
                    </div>

                    <DialogFooter class="gap-2">
                        <Button type="button" variant="outline" class="min-h-11" @click="showCompleteDialog = false">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            :disabled="completeForm.processing"
                            class="min-h-11 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            <CheckCheck class="size-4" />
                            <span>Complete & Start Fresh</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </AppLayout>
</template>
