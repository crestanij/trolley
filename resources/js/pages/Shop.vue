<script setup lang="ts">
import CompleteShopDialog from '@/components/trolley/CompleteShopDialog.vue';
import { Button } from '@/components/ui/button';
import { useShoppingList, type ActiveShopMeta } from '@/composables/useShoppingList';
import AppLayout from '@/layouts/AppLayout.vue';
import { resolveShopColor, resolveShopIcon } from '@/lib/trolley';
import type { ActiveShoppingList, BreadcrumbItemType, ShopSummary } from '@/types';
import { show as showBuilderRoute } from '@routes/builder/index';
import { show as showShopRoute } from '@routes/shop/index';
import { Head, Link } from '@inertiajs/vue3';
import { Check, CheckCheck, ClipboardList, Sun } from '@lucide/vue';
import { computed, ref, toRef } from 'vue';

interface Props {
    shops: ShopSummary[];
    activeShop: ActiveShopMeta;
    activeList: ActiveShoppingList;
}

const props = defineProps<Props>();

const breadcrumbs = computed<BreadcrumbItemType[]>(() => [
    { title: 'Shop', href: showShopRoute.url(props.activeShop.id) },
    { title: props.activeShop.name, href: showShopRoute.url(props.activeShop.id) },
]);

const showCompleteDialog = ref(false);

const {
    localShops,
    remainingItems,
    checkedItems,
    totalCount,
    progressPercent,
    groupedAllItems,
    toggleItem,
    wakeLockSupported,
    wakeLockActive,
    toggleWakeLock,
} = useShoppingList(
    toRef(props, 'shops'),
    toRef(props, 'activeShop'),
    toRef(props, 'activeList'),
    {
        isPaused: () => showCompleteDialog.value,
        onShopChange: () => {
            showCompleteDialog.value = false;
        },
    },
);

const shopColor = computed(() => resolveShopColor(props.activeShop.color));
const ShopIcon = computed(() => resolveShopIcon(props.activeShop.icon));
</script>

<template>
    <Head :title="`Shop · ${activeShop.name}`" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-3 pt-3 pb-24 md:px-6 md:pt-5 md:pb-12">
            <!-- Horizontal Shop Picker Pills -->
            <div class="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 no-scrollbar md:mx-0 md:px-0">
                <Link
                    v-for="shop in localShops"
                    :key="shop.id"
                    :href="showShopRoute.url(shop.id)"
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
            </div>

            <!-- Progress & Status Header Card -->
            <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                <div class="flex items-center justify-between gap-2">
                    <div class="flex min-w-0 items-center gap-2.5">
                        <div class="flex size-10 shrink-0 items-center justify-center rounded-xl" :class="shopColor.iconBg">
                            <component :is="ShopIcon" class="size-5" />
                        </div>
                        <div class="min-w-0">
                            <h1 class="truncate text-base font-bold leading-tight">{{ activeShop.name }}</h1>
                            <p class="text-xs text-muted-foreground">
                                <template v-if="totalCount === 0">No items on this list yet</template>
                                <template v-else-if="remainingItems.length === 0">
                                    <span class="font-semibold text-emerald-600 dark:text-emerald-400">All {{ totalCount }} items got!</span>
                                </template>
                                <template v-else>
                                    <span class="font-semibold text-foreground">{{ remainingItems.length }} left</span>
                                    <span> · {{ checkedItems.length }} / {{ totalCount }} got</span>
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
                            :class="wakeLockActive ? '!bg-amber-500 !text-white hover:!bg-amber-600' : ''"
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
                                    ? '!bg-emerald-600 !text-white hover:!bg-emerald-700'
                                    : ''
                            "
                            @click="showCompleteDialog = true"
                        >
                            <CheckCheck class="size-4" />
                            <span>Complete</span>
                        </Button>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div v-if="totalCount > 0" class="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                        class="h-full rounded-full transition-[width] duration-300"
                        :class="shopColor.progressBar"
                        :style="{ width: `${progressPercent}%` }"
                    />
                </div>
            </div>

            <!-- Empty State -> direct CTA to List Builder -->
            <div
                v-if="totalCount === 0"
                class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center"
            >
                <div class="flex size-14 items-center justify-center rounded-2xl" :class="shopColor.iconBg">
                    <component :is="ShopIcon" class="size-7" />
                </div>
                <h2 class="mt-3 text-base font-semibold">Nothing on your {{ activeShop.name }} list</h2>
                <p class="mt-1 max-w-xs text-sm text-muted-foreground">
                    Add items in List Builder first, then come back here for a clean in-store checklist.
                </p>
                <Button as-child class="mt-4 min-h-11 gap-2 rounded-xl !bg-emerald-600 px-5 !text-white hover:!bg-emerald-700">
                    <Link :href="showBuilderRoute.url(activeShop.id)">
                        <ClipboardList class="size-4" />
                        <span>Open List Builder</span>
                    </Link>
                </Button>
            </div>

            <!-- All Done Banner -->
            <div
                v-if="totalCount > 0 && remainingItems.length === 0"
                class="flex flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-6 text-center"
            >
                <div class="flex size-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <CheckCheck class="size-5" />
                </div>
                <h2 class="mt-2.5 text-base font-bold text-emerald-800 dark:text-emerald-200">
                    All done! Everything is in the trolley
                </h2>
                <p class="mt-1 text-xs text-emerald-700/80 dark:text-emerald-300/80">
                    Complete this shop to archive it and start a fresh list.
                </p>
                <Button
                    type="button"
                    class="mt-3.5 min-h-11 gap-2 rounded-xl !bg-emerald-600 px-5 !text-white hover:!bg-emerald-700"
                    @click="showCompleteDialog = true"
                >
                    <CheckCheck class="size-4" />
                    <span>Complete Shop & Start Fresh</span>
                </Button>
            </div>

            <!-- DISTRACTION-FREE SHOPPING LIST (items stay in place and visually transform when ticked) -->
            <div v-if="totalCount > 0" class="space-y-3.5">
                <div v-for="group in groupedAllItems" :key="group.key" class="space-y-1.5">
                    <div v-if="group.label" class="flex items-center justify-between px-1 pt-0.5">
                        <span class="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                            {{ group.label }}
                        </span>
                        <span
                            v-if="group.remainingCount === 0"
                            class="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                        >
                            <Check class="size-3 stroke-[3]" />
                            Done
                        </span>
                        <span v-else class="text-[11px] font-medium text-muted-foreground tabular-nums">
                            {{ group.checkedCount }} / {{ group.items.length }}
                        </span>
                    </div>

                    <div class="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
                        <button
                            v-for="item in group.items"
                            :key="item.id"
                            type="button"
                            class="flex min-h-[58px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors active:scale-[0.99]"
                            :class="
                                item.is_checked
                                    ? 'bg-emerald-500/8 dark:bg-emerald-500/10'
                                    : 'bg-card hover:bg-accent/40'
                            "
                            @click="toggleItem(item)"
                        >
                            <!-- Large visual checkbox indicator -->
                            <span
                                class="flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                                :class="
                                    item.is_checked
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-muted-foreground/45 bg-background'
                                "
                            >
                                <Check v-if="item.is_checked" class="size-4 stroke-[3]" />
                            </span>

                            <!-- Item label, quantity, note -->
                            <div class="min-w-0 flex-1">
                                <div class="flex flex-wrap items-center gap-2">
                                    <span
                                        class="text-base leading-snug transition-colors"
                                        :class="
                                            item.is_checked
                                                ? 'font-normal text-muted-foreground line-through'
                                                : 'font-semibold text-foreground'
                                        "
                                    >
                                        {{ item.name }}
                                    </span>
                                    <span
                                        v-if="item.quantity"
                                        class="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
                                        :class="
                                            item.is_checked
                                                ? 'bg-emerald-500/15 text-emerald-700/80 line-through dark:text-emerald-300/80'
                                                : 'bg-secondary text-secondary-foreground'
                                        "
                                    >
                                        {{ item.quantity }}
                                    </span>
                                </div>
                                <p
                                    v-if="item.note"
                                    class="mt-0.5 text-xs"
                                    :class="item.is_checked ? 'text-muted-foreground/60 line-through' : 'text-muted-foreground'"
                                >
                                    {{ item.note }}
                                </p>
                            </div>

                            <!-- Subtle "Got" pill when checked -->
                            <span
                                v-if="item.is_checked"
                                class="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                            >
                                Got
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <CompleteShopDialog
            v-model:open="showCompleteDialog"
            :list-id="activeList.id"
            :shop-name="activeShop.name"
            :remaining-count="remainingItems.length"
        />
    </AppLayout>
</template>
