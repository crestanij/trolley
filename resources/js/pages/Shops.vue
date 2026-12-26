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
import type { BreadcrumbItemType, ShopSummary } from '@/types';
import { show as showShopRoute } from '@routes/shop/index';
import { destroy as destroyCategoryRoute, store as storeCategoryRoute } from '@routes/shops/categories/index';
import { destroy as destroyShopRoute, index as shopsIndexRoute, store as storeShopRoute, update as updateShopRoute } from '@routes/shops/index';
import { Head, Link, router, useForm } from '@inertiajs/vue3';
import { Archive, ChevronRight, ListFilter, Pencil, Plus, RotateCcw, Trash2, X } from '@lucide/vue';
import { computed, ref } from 'vue';

interface Props {
    shops: ShopSummary[];
    validIcons: string[];
    validColors: string[];
}

const props = defineProps<Props>();

const breadcrumbs: BreadcrumbItemType[] = [
    { title: 'Shops', href: shopsIndexRoute.url() },
];

// Create / Edit Shop Dialog
const showShopDialog = ref(false);
const editingShop = ref<ShopSummary | null>(null);

const shopForm = useForm({
    name: '',
    icon: 'shopping-cart',
    color: 'emerald',
    use_aisles: false as boolean,
    seed_default_aisles: true as boolean,
});

function openCreateShop() {
    editingShop.value = null;
    shopForm.reset();
    shopForm.icon = 'store';
    shopForm.color = 'sky';
    shopForm.use_aisles = false;
    shopForm.seed_default_aisles = true;
    showShopDialog.value = true;
}

function openEditShop(shop: ShopSummary) {
    editingShop.value = shop;
    shopForm.name = shop.name;
    shopForm.icon = shop.icon;
    shopForm.color = shop.color;
    shopForm.use_aisles = shop.use_aisles;
    shopForm.seed_default_aisles = false;
    showShopDialog.value = true;
}

function submitShop() {
    if (editingShop.value) {
        shopForm.patch(updateShopRoute.url(editingShop.value.id), {
            preserveScroll: true,
            onSuccess: () => {
                showShopDialog.value = false;
            },
        });
    } else {
        shopForm.post(storeShopRoute.url(), {
            preserveScroll: true,
            onSuccess: () => {
                showShopDialog.value = false;
            },
        });
    }
}

function toggleArchive(shop: ShopSummary) {
    router.patch(
        updateShopRoute.url(shop.id),
        {
            name: shop.name,
            icon: shop.icon,
            color: shop.color,
            use_aisles: shop.use_aisles,
            is_archived: !shop.is_archived,
        },
        { preserveScroll: true },
    );
}

function deleteShop(shop: ShopSummary) {
    if (!confirm(`Delete "${shop.name}" and all of its lists? This cannot be undone.`)) {
        return;
    }
    router.delete(destroyShopRoute.url(shop.id), { preserveScroll: true });
}

// Manage Aisles Dialog
const managingAislesShop = ref<ShopSummary | null>(null);
const aisleForm = useForm({ name: '' });

function openAisles(shop: ShopSummary) {
    managingAislesShop.value = shop;
    aisleForm.reset();
}

const currentAislesShop = computed<ShopSummary | null>(() => {
    if (!managingAislesShop.value) return null;
    return props.shops.find((s) => s.id === managingAislesShop.value?.id) ?? managingAislesShop.value;
});

function addAisle() {
    const shop = currentAislesShop.value;
    if (!shop || !aisleForm.name.trim()) return;
    aisleForm.post(storeCategoryRoute.url(shop.id), {
        preserveScroll: true,
        onSuccess: () => aisleForm.reset(),
    });
}

function removeAisle(categoryId: number) {
    router.delete(destroyCategoryRoute.url(categoryId), { preserveScroll: true });
}
</script>

<template>
    <Head title="Shops" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-3 py-4 md:px-6 md:py-6">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <h1 class="text-xl font-bold tracking-tight">Shops</h1>
                    <p class="text-xs text-muted-foreground">Add grocery stores, hardware shops, chemists, or any place you shop.</p>
                </div>
                <Button
                    type="button"
                    class="min-h-11 gap-1.5 rounded-xl bg-emerald-600 px-4 text-white hover:bg-emerald-700"
                    @click="openCreateShop"
                >
                    <Plus class="size-4" />
                    <span>Add Shop</span>
                </Button>
            </div>

            <div class="space-y-2.5">
                <div
                    v-for="shop in shops"
                    :key="shop.id"
                    class="rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-opacity"
                    :class="shop.is_archived ? 'opacity-60' : ''"
                >
                    <div class="flex items-center justify-between gap-3">
                        <Link
                            :href="showShopRoute.url(shop.id)"
                            class="flex min-w-0 flex-1 items-center gap-3"
                        >
                            <div
                                class="flex size-11 shrink-0 items-center justify-center rounded-xl"
                                :class="resolveShopColor(shop.color).iconBg"
                            >
                                <component :is="resolveShopIcon(shop.icon)" class="size-5" />
                            </div>
                            <div class="min-w-0 flex-1">
                                <div class="flex items-center gap-2">
                                    <span class="truncate text-base font-semibold">{{ shop.name }}</span>
                                    <span
                                        v-if="shop.is_archived"
                                        class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground uppercase"
                                    >
                                        Archived
                                    </span>
                                </div>
                                <p class="text-xs text-muted-foreground">
                                    <span class="font-medium text-foreground">{{ shop.remaining_count }} left</span>
                                    <span> · {{ shop.checked_count }} in trolley</span>
                                    <span v-if="shop.completed_lists_count"> · {{ shop.completed_lists_count }} past trips</span>
                                </p>
                            </div>
                            <ChevronRight class="size-4 shrink-0 text-muted-foreground" />
                        </Link>
                    </div>

                    <div class="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-2.5">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            class="min-h-9 gap-1.5 rounded-lg text-xs"
                            @click="openEditShop(shop)"
                        >
                            <Pencil class="size-3.5" />
                            <span>Edit</span>
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            class="min-h-9 gap-1.5 rounded-lg text-xs"
                            @click="openAisles(shop)"
                        >
                            <ListFilter class="size-3.5" />
                            <span>Aisles ({{ shop.categories?.length ?? 0 }})</span>
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            class="min-h-9 gap-1.5 rounded-lg text-xs text-muted-foreground"
                            @click="toggleArchive(shop)"
                        >
                            <RotateCcw v-if="shop.is_archived" class="size-3.5" />
                            <Archive v-else class="size-3.5" />
                            <span>{{ shop.is_archived ? 'Restore' : 'Archive' }}</span>
                        </Button>

                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            class="ml-auto min-h-9 gap-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            @click="deleteShop(shop)"
                        >
                            <Trash2 class="size-3.5" />
                            <span>Delete</span>
                        </Button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Add / Edit Shop Dialog -->
        <Dialog :open="showShopDialog" @update:open="(v) => (showShopDialog = v)">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{{ editingShop ? 'Edit Shop' : 'Add a New Shop' }}</DialogTitle>
                    <DialogDescription>
                        {{ editingShop ? 'Update shop name, icon, color, or aisle grouping.' : 'A fresh active list will be created automatically.' }}
                    </DialogDescription>
                </DialogHeader>

                <form class="space-y-4" @submit.prevent="submitShop">
                    <div class="space-y-1.5">
                        <Label for="shop-name">Shop Name</Label>
                        <Input
                            id="shop-name"
                            v-model="shopForm.name"
                            placeholder="e.g. Woolworths, Bunnings, Chemist"
                            required
                            class="h-11"
                        />
                        <p v-if="shopForm.errors.name" class="text-xs text-destructive">{{ shopForm.errors.name }}</p>
                    </div>

                    <div class="space-y-1.5">
                        <Label>Icon</Label>
                        <div class="grid grid-cols-4 gap-2 sm:grid-cols-6">
                            <button
                                v-for="iconName in validIcons"
                                :key="iconName"
                                type="button"
                                class="flex size-11 items-center justify-center rounded-xl border transition-all"
                                :class="
                                    shopForm.icon === iconName
                                        ? resolveShopColor(shopForm.color).pillActive
                                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                                "
                                @click="shopForm.icon = iconName"
                            >
                                <component :is="resolveShopIcon(iconName)" class="size-5" />
                            </button>
                        </div>
                    </div>

                    <div class="space-y-1.5">
                        <Label>Color Accent</Label>
                        <div class="flex flex-wrap gap-2">
                            <button
                                v-for="colorName in validColors"
                                :key="colorName"
                                type="button"
                                class="size-9 rounded-full transition-transform"
                                :class="[
                                    resolveShopColor(colorName).swatch,
                                    shopForm.color === colorName ? 'scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background' : 'opacity-75 hover:opacity-100',
                                ]"
                                :title="colorName"
                                @click="shopForm.color = colorName"
                            />
                        </div>
                    </div>

                    <div class="space-y-2 rounded-xl border border-border bg-muted/40 p-3">
                        <label class="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm font-medium">
                            <input
                                v-model="shopForm.use_aisles"
                                type="checkbox"
                                class="size-5 rounded border-border accent-emerald-600"
                            />
                            <span>Group items by aisle / category</span>
                        </label>
                        <label
                            v-if="!editingShop && shopForm.use_aisles"
                            class="flex min-h-8 cursor-pointer items-center gap-2.5 pl-7 text-xs text-muted-foreground"
                        >
                            <input
                                v-model="shopForm.seed_default_aisles"
                                type="checkbox"
                                class="size-4 rounded border-border accent-emerald-600"
                            />
                            <span>Pre-fill standard grocery aisles (Produce, Dairy, Pantry...)</span>
                        </label>
                    </div>

                    <DialogFooter class="gap-2">
                        <Button type="button" variant="outline" class="min-h-11" @click="showShopDialog = false">
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            :disabled="shopForm.processing"
                            class="min-h-11 bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                            {{ editingShop ? 'Save Changes' : 'Create Shop' }}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>

        <!-- Manage Aisles Dialog -->
        <Dialog :open="managingAislesShop !== null" @update:open="(v) => !v && (managingAislesShop = null)">
            <DialogContent class="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Aisles — {{ currentAislesShop?.name }}</DialogTitle>
                    <DialogDescription>
                        Customize the sections used to group items on this shop's list.
                    </DialogDescription>
                </DialogHeader>

                <div class="space-y-4">
                    <form class="space-y-1.5" @submit.prevent="addAisle">
                        <div class="flex gap-2">
                            <Input
                                v-model="aisleForm.name"
                                placeholder="Add aisle (e.g. Deli, Garden)"
                                class="h-11 flex-1"
                            />
                            <Button
                                type="submit"
                                :disabled="aisleForm.processing"
                                class="min-h-11 !bg-emerald-600 !text-white hover:!bg-emerald-700"
                            >
                                Add
                            </Button>
                        </div>
                        <p v-if="aisleForm.errors.name" class="text-xs text-destructive">{{ aisleForm.errors.name }}</p>
                    </form>

                    <div v-if="(currentAislesShop?.categories?.length ?? 0) === 0" class="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                        No aisles configured yet. Add one above to group items by section.
                    </div>

                    <div v-else class="flex flex-wrap gap-2">
                        <span
                            v-for="cat in currentAislesShop?.categories"
                            :key="cat.id"
                            class="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium"
                        >
                            <span>{{ cat.name }}</span>
                            <button
                                type="button"
                                class="rounded-full p-0.5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive"
                                title="Remove aisle"
                                @click="removeAisle(cat.id)"
                            >
                                <X class="size-3.5" />
                            </button>
                        </span>
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" class="min-h-11" @click="managingAislesShop = null">
                        Done
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </AppLayout>
</template>
