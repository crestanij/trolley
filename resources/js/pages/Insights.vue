<script setup lang="ts">
import EChart from '@/components/charts/EChart.vue';
import AppLayout from '@/layouts/AppLayout.vue';
import { resolveShopColor } from '@/lib/trolley';
import type { BreadcrumbItemType } from '@/types';
import { index as insightsIndexRoute } from '@routes/insights/index';
import { Head } from '@inertiajs/vue3';
import type { EChartsOption } from 'echarts';
import { CheckCheck, ShoppingBag, ShoppingCart, Store } from '@lucide/vue';
import { computed } from 'vue';

interface Props {
    insights: {
        kpis: {
            completed_trips: number;
            total_items_bought: number;
            active_remaining: number;
            shops_count: number;
        };
        trips_per_shop: {
            shop_name: string;
            color: string;
            trips: number;
            items: number;
        }[];
        monthly_trend: {
            month: string;
            trips: number;
            items: number;
        }[];
        top_items: {
            name: string;
            shop_name: string;
            times_added: number;
        }[];
    };
}

const props = defineProps<Props>();

const breadcrumbs: BreadcrumbItemType[] = [
    { title: 'Insights', href: insightsIndexRoute.url() },
];

const monthlyOption = computed<EChartsOption>(() => ({
    tooltip: { trigger: 'axis' },
    grid: { left: 32, right: 16, top: 24, bottom: 28 },
    xAxis: {
        type: 'category',
        data: props.insights.monthly_trend.map((m) => m.month),
    },
    yAxis: {
        type: 'value',
        minInterval: 1,
    },
    series: [
        {
            name: 'Trips',
            type: 'bar',
            barMaxWidth: 28,
            itemStyle: { color: '#10b981', borderRadius: [6, 6, 0, 0] },
            data: props.insights.monthly_trend.map((m) => m.trips),
        },
    ],
}));

const shopBreakdownOption = computed<EChartsOption>(() => ({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 96, right: 20, top: 12, bottom: 24 },
    xAxis: { type: 'value', minInterval: 1 },
    yAxis: {
        type: 'category',
        data: props.insights.trips_per_shop.map((s) => s.shop_name),
    },
    series: [
        {
            name: 'Trips',
            type: 'bar',
            barMaxWidth: 24,
            data: props.insights.trips_per_shop.map((s) => ({
                value: s.trips,
                itemStyle: {
                    color: resolveShopColor(s.color).hex,
                    borderRadius: [0, 6, 6, 0],
                },
            })),
        },
    ],
}));
</script>

<template>
    <Head title="Insights" />

    <AppLayout :breadcrumbs="breadcrumbs">
        <div class="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-3 py-4 md:px-6 md:py-6">
            <div>
                <h1 class="text-xl font-bold tracking-tight">Household Insights</h1>
                <p class="text-xs text-muted-foreground">Overview of shopping trips, active lists, and household staples.</p>
            </div>

            <!-- KPI Cards -->
            <div class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                    <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CheckCheck class="size-3.5 text-emerald-500" />
                        <span>Completed Trips</span>
                    </div>
                    <div class="mt-1 text-2xl font-bold tabular-nums">{{ insights.kpis.completed_trips }}</div>
                </div>

                <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                    <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShoppingBag class="size-3.5 text-sky-500" />
                        <span>Items Bought</span>
                    </div>
                    <div class="mt-1 text-2xl font-bold tabular-nums">{{ insights.kpis.total_items_bought }}</div>
                </div>

                <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                    <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShoppingCart class="size-3.5 text-amber-500" />
                        <span>Still Needed</span>
                    </div>
                    <div class="mt-1 text-2xl font-bold tabular-nums">{{ insights.kpis.active_remaining }}</div>
                </div>

                <div class="rounded-2xl border border-border bg-card p-3.5 shadow-xs">
                    <div class="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Store class="size-3.5 text-violet-500" />
                        <span>Active Shops</span>
                    </div>
                    <div class="mt-1 text-2xl font-bold tabular-nums">{{ insights.kpis.shops_count }}</div>
                </div>
            </div>

            <!-- Monthly Trips Chart -->
            <div class="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <h2 class="mb-2 text-sm font-semibold">Monthly Completed Shops</h2>
                <EChart :option="monthlyOption" height="220px" />
            </div>

            <!-- Trips per Shop Chart -->
            <div v-if="insights.trips_per_shop.length > 0" class="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <h2 class="mb-2 text-sm font-semibold">Trips by Shop</h2>
                <EChart :option="shopBreakdownOption" height="220px" />
            </div>

            <!-- Top Frequent Items -->
            <div class="rounded-2xl border border-border bg-card p-4 shadow-xs">
                <h2 class="mb-3 text-sm font-semibold">Most Frequently Bought Staples</h2>
                <div v-if="insights.top_items.length === 0" class="py-6 text-center text-xs text-muted-foreground">
                    Add items to your shopping lists to build up your household staples.
                </div>
                <div v-else class="divide-y divide-border">
                    <div
                        v-for="(item, idx) in insights.top_items"
                        :key="`${item.shop_name}-${item.name}`"
                        class="flex items-center justify-between py-2.5 text-sm"
                    >
                        <div class="flex min-w-0 items-center gap-2.5">
                            <span class="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold tabular-nums text-muted-foreground">
                                {{ idx + 1 }}
                            </span>
                            <span class="truncate font-medium">{{ item.name }}</span>
                            <span class="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                                {{ item.shop_name }}
                            </span>
                        </div>
                        <span class="shrink-0 text-xs font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                            {{ item.times_added }}×
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </AppLayout>
</template>
