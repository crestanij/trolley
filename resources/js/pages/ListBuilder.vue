<script setup lang="ts">
import CompleteShopDialog from '@/components/trolley/CompleteShopDialog.vue';
import ScanListDialog from '@/components/trolley/ScanListDialog.vue';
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
import { getXsrfHeaders, useShoppingList, type ActiveShopMeta } from '@/composables/useShoppingList';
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
import { show as showBuilderRoute } from '@routes/builder/index';
import { destroy as destroyItemRoute, update as updateItemRoute } from '@routes/items/index';
import { store as storeListItemRoute } from '@routes/lists/items/index';
import { show as showShopRoute } from '@routes/shop/index';
import { index as shopsIndexRoute } from '@routes/shops/index';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import {
    Camera,
    Check,
    CheckCheck,
    ChevronDown,
    ChevronRight,
    LoaderCircle,
    Pencil,
    Plus,
    ShoppingCart,
    SlidersHorizontal,
    Sparkles,
    Trash2,
    X,
} from '@lucide/vue';
import { computed, ref, toRef } from 'vue';

interface Props {
    shops: ShopSummary[];
    activeShop: ActiveShopMeta;
    activeList: ActiveShoppingList;
    categories: ShopCategoryItem[];
    catalog: CatalogSuggestion[];
    ocrEngine: 'gemini' | 'tesseract';
}

const props = defineProps<Props>();

const breadcrumbs = computed<BreadcrumbItemType[]>(() => [
    { title: 'List Builder', href: showBuilderRoute.url(props.activeShop.id) },
    { title: props.activeShop.name, href: showBuilderRoute.url(props.activeShop.id) },
]);

const showFrequentDrawer = ref(false);
const showAddDetails = ref(false);
const showCompleteDialog = ref(false);
const showScanDialog = ref(false);
const editingItem = ref<ShoppingItem | null>(null);
const isAdding = ref(false);
const addError = ref<string | null>(null);

// Quick-add fields
const addName = ref('');
const addQuantity = ref('');
const addNote = ref('');
const addCategoryId = ref<string | number>('');
const addInputRef = ref<{ focus: () => void; el: HTMLInputElement | null } | null>(null);
const showSuggestions = ref(false);
let blurHideTimer: number | null = null;

const {
    localItems,
    localShops,
    lastUpdatedAt,
    remainingItems,
    checkedItems,
    totalCount,
    groupedAllItems,
    updateShopBadgeDelta,
    toggleItem,
} = useShoppingList(
    toRef(props, 'shops'),
    toRef(props, 'activeShop'),
    toRef(props, 'activeList'),
    {
        isPaused: () => isAdding.value || editingItem.value !== null || showCompleteDialog.value || showScanDialog.value,
        onShopChange: () => {
            addName.value = '';
            addQuantity.value = '';
            addNote.value = '';
            addCategoryId.value = '';
            addError.value = null;
            showAddDetails.value = false;
            editingItem.value = null;
            showCompleteDialog.value = false;
            showScanDialog.value = false;
        },
    },
);

const shopColor = computed(() => resolveShopColor(props.activeShop.color));
const ShopIcon = computed(() => resolveShopIcon(props.activeShop.icon));

const normalizedActiveNames = computed(() => new Set(localItems.value.map((i) => i.name.trim().toLowerCase())));

const matchingSuggestions = computed(() => {
    const query = addName.value.trim().toLowerCase();
    if (!query) return [];
    return props.catalog
        .filter((c) => c.name.toLowerCase().includes(query) && !normalizedActiveNames.value.has(c.name.toLowerCase()))
        .slice(0, 6);
});

const frequentChips = computed(() =>
    props.catalog
        .filter((c) => !normalizedActiveNames.value.has(c.name.toLowerCase()))
        .slice(0, 12),
);

function handleInputFocus() {
    if (blurHideTimer !== null) {
        clearTimeout(blurHideTimer);
        blurHideTimer = null;
    }
    showSuggestions.value = true;
}

function handleInputBlur() {
    blurHideTimer = window.setTimeout(() => {
        showSuggestions.value = false;
    }, 150);
}

/**
 * Fast JSON item addition — works reliably with Android predictive text (reads live DOM input value
 * if IME composition hasn't flushed yet) and appends immediately without a full Inertia reload.
 */
async function addItemRequest(payload: {
    name: string;
    quantity?: string | null;
    note?: string | null;
    shop_category_id?: number | null;
}) {
    const cleanName = payload.name.trim();
    if (!cleanName || isAdding.value) return;

    isAdding.value = true;
    addError.value = null;

    try {
        const res = await fetch(storeListItemRoute.url(props.activeList.id), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...getXsrfHeaders(),
            },
            body: JSON.stringify({
                name: cleanName,
                quantity: payload.quantity?.trim() || null,
                note: payload.note?.trim() || null,
                shop_category_id: payload.shop_category_id ?? null,
            }),
        });

        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.message || `Could not add item (${res.status})`);
        }

        const data = await res.json();
        if (data.item) {
            localItems.value = [...localItems.value, data.item];
            updateShopBadgeDelta(props.activeShop.id, 1, 0);
        }
        if (data.updated_at) {
            lastUpdatedAt.value = data.updated_at;
        }

        addName.value = '';
        addQuantity.value = '';
        addNote.value = '';
        showSuggestions.value = false;
        addInputRef.value?.focus();
    } catch (e) {
        addError.value = e instanceof Error ? e.message : 'Failed to add item.';
    } finally {
        isAdding.value = false;
    }
}

function submitAdd() {
    // Fallback to live DOM value so Android Gboard/Samsung IME composition words submit on first tap!
    const rawName = addName.value || addInputRef.value?.el?.value || '';
    if (!rawName.trim()) {
        addInputRef.value?.focus();
        return;
    }

    addItemRequest({
        name: rawName,
        quantity: addQuantity.value || null,
        note: addNote.value || null,
        shop_category_id: addCategoryId.value ? Number(addCategoryId.value) : null,
    });
}

function quickAddSuggestion(suggestion: CatalogSuggestion) {
    addItemRequest({
        name: suggestion.name,
        quantity: suggestion.default_quantity || null,
        shop_category_id: suggestion.default_category_id || null,
    });
}

function handleOcrImported(payload: { items: ShoppingItem[]; updated_at: string | null }) {
    if (payload.items.length > 0) {
        localItems.value = [...localItems.value, ...payload.items];
        updateShopBadgeDelta(props.activeShop.id, payload.items.length, 0);
    }
    if (payload.updated_at) {
        lastUpdatedAt.value = payload.updated_at;
    }
}

// Edit item dialog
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
</script>

<template>
    <Head :title="`List Builder · ${activeShop.name}`" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-3 pt-3 pb-44 md:px-6 md:pt-5 md:pb-32">
            <!-- Horizontal Shop Switcher -->
            <div class="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 no-scrollbar md:mx-0 md:px-0">
                <Link
                    v-for="shop in localShops"
                    :key="shop.id"
                    :href="showBuilderRoute.url(shop.id)"
                    class="flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors active:scale-95"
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
                        :class="shop.id === activeShop.id ? 'bg-white/25 text-white' : 'bg-muted text-foreground'"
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

            <!-- Builder Header Card -->
            <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex min-w-0 items-center gap-2.5">
                        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl" :class="shopColor.iconBg">
                            <component :is="ShopIcon" class="size-5" />
                        </div>
                        <div class="min-w-0">
                            <h1 class="truncate text-base font-bold leading-tight">{{ activeShop.name }} List</h1>
                            <p class="text-xs text-muted-foreground">
                                <template v-if="totalCount === 0">Add items below to build your list</template>
                                <template v-else>
                                    <span class="font-semibold text-foreground">{{ remainingItems.length }} to get</span>
                                    <span v-if="checkedItems.length > 0"> · {{ checkedItems.length }} already ticked</span>
                                </template>
                            </p>
                        </div>
                    </div>

                    <div class="flex shrink-0 items-center gap-1.5">
                        <Button
                            type="button"
                            variant="outline"
                            class="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
                            title="Scan a photo of a handwritten list"
                            @click="showScanDialog = true"
                        >
                            <Camera class="size-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Scan</span>
                        </Button>

                        <Button
                            v-if="totalCount > 0"
                            as-child
                            class="min-h-10 gap-1.5 rounded-xl !bg-emerald-600 px-3.5 text-xs font-semibold !text-white hover:!bg-emerald-700"
                        >
                            <Link :href="showShopRoute.url(activeShop.id)">
                                <ShoppingCart class="size-4" />
                                <span>Shop</span>
                            </Link>
                        </Button>

                        <Button
                            v-if="totalCount > 0"
                            type="button"
                            size="icon"
                            variant="outline"
                            class="size-10 rounded-xl"
                            title="Complete shop & start fresh"
                            @click="showCompleteDialog = true"
                        >
                            <CheckCheck class="size-4" />
                        </Button>
                    </div>
                </div>

                <!-- Frequent Staples Quick-Tap Drawer -->
                <div v-if="frequentChips.length > 0" class="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2">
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
                        :disabled="isAdding"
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
                <h2 class="mt-3 text-base font-semibold">Start building your {{ activeShop.name }} list</h2>
                <p class="mt-1 max-w-xs text-sm text-muted-foreground">
                    Type an item in the bar below and tap Add. When you're at the store, switch to <strong>Shop</strong> for a clean ticking view.
                </p>
            </div>

            <!-- Editable List -->
            <div v-else class="space-y-3">
                <div v-for="group in groupedAllItems" :key="group.key" class="space-y-1.5">
                    <div v-if="group.label" class="flex items-center justify-between px-1 pt-0.5">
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
                            class="flex min-h-[54px] items-center gap-1.5 pr-1.5 transition-colors"
                            :class="item.is_checked ? 'bg-emerald-500/8' : ''"
                        >
                            <button
                                type="button"
                                class="flex min-h-[54px] flex-1 items-center gap-3 px-3.5 py-2.5 text-left"
                                @click="toggleItem(item)"
                            >
                                <span
                                    class="flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                                    :class="
                                        item.is_checked
                                            ? 'border-emerald-600 bg-emerald-600 text-white'
                                            : 'border-muted-foreground/45 bg-background'
                                    "
                                >
                                    <Check v-if="item.is_checked" class="size-3 stroke-[3]" />
                                </span>
                                <div class="min-w-0 flex-1">
                                    <div class="flex flex-wrap items-center gap-1.5">
                                        <span
                                            class="text-[15px] leading-snug"
                                            :class="
                                                item.is_checked
                                                    ? 'text-muted-foreground line-through'
                                                    : 'font-medium text-foreground'
                                            "
                                        >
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
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent hover:text-foreground"
                                title="Edit item"
                                @click.stop="openEdit(item)"
                            >
                                <Pencil class="size-4" />
                            </button>

                            <button
                                type="button"
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground/75 hover:bg-destructive/10 hover:text-destructive"
                                title="Delete item"
                                @click.stop="deleteItem(item)"
                            >
                                <Trash2 class="size-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- STICKY THUMB-ZONE QUICK-ADD BAR (solid background, zero backdrop-blur lag, Android IME safe) -->
        <div
            class="fixed inset-x-0 bottom-[calc(3.85rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background px-3 py-2.5 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] md:bottom-0 md:left-64 md:px-6 md:py-3"
        >
            <div class="mx-auto max-w-2xl">
                <p v-if="addError" class="mb-1.5 text-xs font-medium text-destructive">{{ addError }}</p>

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
                        @pointerdown.prevent="quickAddSuggestion(s)"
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
                    <Input v-model="addQuantity" placeholder="Qty (e.g. 2x, 500g)" class="h-10 text-sm" />
                    <Input v-model="addNote" placeholder="Note (e.g. unsalted)" class="h-10 text-sm" />
                    <select
                        v-if="activeShop.use_aisles && categories.length > 0"
                        v-model="addCategoryId"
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
                        v-model="addName"
                        :placeholder="`Add item to ${activeShop.name}...`"
                        class="h-11 flex-1 rounded-xl text-base md:text-sm"
                        autocomplete="off"
                        enterkeyhint="done"
                        @focus="handleInputFocus"
                        @blur="handleInputBlur"
                    />

                    <Button
                        type="submit"
                        :disabled="isAdding"
                        class="h-11 shrink-0 gap-1 rounded-xl !bg-emerald-600 px-4 font-semibold !text-white hover:!bg-emerald-700"
                    >
                        <LoaderCircle v-if="isAdding" class="size-4 animate-spin" />
                        <Plus v-else class="size-4" />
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

                    <div :class="activeShop.use_aisles && categories.length > 0 ? 'grid grid-cols-2 gap-3' : ''">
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
                            <Button
                                type="submit"
                                :disabled="editForm.processing"
                                class="min-h-11 !bg-emerald-600 !text-white hover:!bg-emerald-700"
                            >
                                Save
                            </Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        <CompleteShopDialog
            v-model:open="showCompleteDialog"
            :list-id="activeList.id"
            :shop-name="activeShop.name"
            :remaining-count="remainingItems.length"
        />

        <ScanListDialog
            v-model:open="showScanDialog"
            :list-id="activeList.id"
            :shop-name="activeShop.name"
            :use-aisles="activeShop.use_aisles"
            :categories="categories"
            :ocr-engine="ocrEngine"
            @imported="handleOcrImported"
        />
    </AppLayout>
</template>
