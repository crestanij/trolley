<script setup lang="ts">
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/AppLayout.vue';
import { formatShortDate, resolveShopColor, resolveShopIcon } from '@/lib/trolley';
import type { BreadcrumbItemType, CompletedListSummary } from '@/types';
import {
    destroy as destroyHistoryRoute,
    exportMethod as exportHistoryRoute,
    index as historyIndexRoute,
    restock as restockHistoryRoute,
} from '@routes/history/index';
import { Head, Link, router } from '@inertiajs/vue3';
import { Check, ChevronDown, ChevronRight, Download, History as HistoryIcon, Plus, RotateCcw, Trash2 } from '@lucide/vue';
import { ref } from 'vue';

interface Props {
    lists: CompletedListSummary[];
    shops: { id: number; name: string; icon: string; color: string }[];
    selectedShopId: number | null;
}

defineProps<Props>();

const breadcrumbs: BreadcrumbItemType[] = [
    { title: 'History', href: historyIndexRoute.url() },
];

const expandedIds = ref<Set<number>>(new Set());

function toggleExpand(id: number) {
    const next = new Set(expandedIds.value);
    if (next.has(id)) {
        next.delete(id);
    } else {
        next.add(id);
    }
    expandedIds.value = next;
}

function restockAll(listId: number) {
    router.post(restockHistoryRoute.url(listId), {}, { preserveScroll: true });
}

function restockSingle(listId: number, itemId: number) {
    router.post(restockHistoryRoute.url(listId), { item_ids: [itemId] }, { preserveScroll: true });
}

function deleteList(listId: number) {
    if (!confirm('Remove this completed list from history?')) return;
    router.delete(destroyHistoryRoute.url(listId), { preserveScroll: true });
}
</script>

<template>
    <Head title="History" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-3 py-4 md:px-6 md:py-6">
            <div class="flex items-center justify-between gap-2">
                <div>
                    <h1 class="text-xl font-bold tracking-tight">Completed Shops</h1>
                    <p class="text-xs text-muted-foreground">Review past trips or re-add items to your active list.</p>
                </div>
                <a
                    :href="exportHistoryRoute.url()"
                    class="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium hover:bg-accent"
                >
                    <Download class="size-3.5" />
                    <span>JSON Backup</span>
                </a>
            </div>

            <!-- Shop Filter Pills -->
            <div class="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 no-scrollbar md:mx-0 md:px-0">
                <Link
                    :href="historyIndexRoute.url()"
                    class="flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium transition-colors"
                    :class="
                        selectedShopId === null
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border bg-card text-foreground hover:bg-accent'
                    "
                >
                    All Shops
                </Link>
                <Link
                    v-for="shop in shops"
                    :key="shop.id"
                    :href="historyIndexRoute.url({ query: { shop_id: shop.id } })"
                    class="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors"
                    :class="
                        selectedShopId === shop.id
                            ? resolveShopColor(shop.color).pillActive
                            : 'border-border bg-card text-foreground hover:bg-accent'
                    "
                >
                    <component :is="resolveShopIcon(shop.icon)" class="size-3.5" />
                    <span>{{ shop.name }}</span>
                </Link>
            </div>

            <!-- Empty State -->
            <div
                v-if="lists.length === 0"
                class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center"
            >
                <HistoryIcon class="size-9 text-muted-foreground/60" />
                <h2 class="mt-3 text-base font-semibold">No completed shops yet</h2>
                <p class="mt-1 max-w-xs text-xs text-muted-foreground">
                    When you mark a shopping list completed, it will appear here so you can browse or restock from it anytime.
                </p>
            </div>

            <!-- Completed Lists -->
            <div v-else class="space-y-3">
                <div
                    v-for="list in lists"
                    :key="list.id"
                    class="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                >
                    <button
                        type="button"
                        class="flex min-h-[60px] w-full items-center justify-between gap-3 p-3.5 text-left hover:bg-accent/30"
                        @click="toggleExpand(list.id)"
                    >
                        <div class="flex min-w-0 items-center gap-3">
                            <div
                                class="flex size-10 shrink-0 items-center justify-center rounded-xl"
                                :class="resolveShopColor(list.shop_color).iconBg"
                            >
                                <component :is="resolveShopIcon(list.shop_icon)" class="size-5" />
                            </div>
                            <div class="min-w-0">
                                <div class="flex items-center gap-2">
                                    <span class="truncate text-sm font-bold">{{ list.shop_name }}</span>
                                    <span class="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                                        {{ list.items_count }} items
                                    </span>
                                </div>
                                <p class="truncate text-xs text-muted-foreground">
                                    {{ formatShortDate(list.completed_at) }}
                                    <span v-if="list.completed_by_name"> · by {{ list.completed_by_name }}</span>
                                </p>
                                <p v-if="list.notes" class="mt-0.5 truncate text-xs italic text-muted-foreground">
                                    "{{ list.notes }}"
                                </p>
                            </div>
                        </div>

                        <ChevronDown v-if="expandedIds.has(list.id)" class="size-4 shrink-0 text-muted-foreground" />
                        <ChevronRight v-else class="size-4 shrink-0 text-muted-foreground" />
                    </button>

                    <div v-if="expandedIds.has(list.id)" class="border-t border-border bg-muted/20 p-3">
                        <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                class="min-h-9 gap-1.5 rounded-lg text-xs"
                                @click="restockAll(list.id)"
                            >
                                <RotateCcw class="size-3.5" />
                                <span>Add all to active list</span>
                            </Button>

                            <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                class="min-h-9 gap-1 rounded-lg text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                                @click="deleteList(list.id)"
                            >
                                <Trash2 class="size-3.5" />
                                <span>Delete</span>
                            </Button>
                        </div>

                        <div v-if="list.items.length === 0" class="py-3 text-center text-xs text-muted-foreground">
                            No items recorded on this list.
                        </div>

                        <div v-else class="divide-y divide-border/60 rounded-xl border border-border bg-card">
                            <div
                                v-for="item in list.items"
                                :key="item.id"
                                class="flex min-h-11 items-center justify-between gap-2 px-3 py-2"
                            >
                                <div class="flex min-w-0 items-center gap-2">
                                    <Check
                                        class="size-3.5 shrink-0"
                                        :class="item.is_checked ? 'text-emerald-600' : 'text-muted-foreground/40'"
                                    />
                                    <span class="truncate text-sm">{{ item.name }}</span>
                                    <span
                                        v-if="item.quantity"
                                        class="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium"
                                    >
                                        {{ item.quantity }}
                                    </span>
                                </div>

                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    class="min-h-9 shrink-0 gap-1 rounded-lg px-2.5 text-xs text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                                    @click="restockSingle(list.id, item.id)"
                                >
                                    <Plus class="size-3.5" />
                                    <span>Add</span>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AppLayout>
</template>
