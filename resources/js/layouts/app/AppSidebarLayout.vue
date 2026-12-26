<script setup lang="ts">
import AppContent from '@/components/AppContent.vue';
import AppShell from '@/components/AppShell.vue';
import AppSidebar from '@/components/AppSidebar.vue';
import AppSidebarHeader from '@/components/AppSidebarHeader.vue';
import { useAppearance } from '@/composables/useAppearance';
import type { BreadcrumbItemType, SharedData } from '@/types';
import { index as builderIndex } from '@routes/builder/index';
import { index as historyIndex } from '@routes/history/index';
import { index as insightsIndex } from '@routes/insights/index';
import { index as shopIndex } from '@routes/shop/index';
import { index as shopsIndex } from '@routes/shops/index';
import { Link, usePage } from '@inertiajs/vue3';
import { BarChart3, CheckCircle2, ClipboardList, History, ShoppingCart, Store } from '@lucide/vue';
import { computed } from 'vue';

interface Props {
    breadcrumbs?: BreadcrumbItemType[];
}

withDefaults(defineProps<Props>(), {
    breadcrumbs: () => [],
});

useAppearance();
const page = usePage<SharedData>();
const flashStatus = computed(() => page.props.flash?.status);

const mobileNav = [
    { title: 'Shop', href: shopIndex.url(), icon: ShoppingCart },
    { title: 'Builder', href: builderIndex.url(), icon: ClipboardList },
    { title: 'Shops', href: shopsIndex.url(), icon: Store },
    { title: 'History', href: historyIndex.url(), icon: History },
    { title: 'Insights', href: insightsIndex.url(), icon: BarChart3 },
];

const isCurrent = (href: string) => {
    if (href === '/') {
        return page.url === '/' || page.url.startsWith('/shop/');
    }
    return page.url === href || page.url.startsWith(`${href}/`) || page.url.startsWith(`${href}?`);
};
</script>

<template>
    <AppShell variant="sidebar">
        <AppSidebar />
        <AppContent variant="sidebar" class="relative min-h-dvh overflow-x-hidden pb-20 md:pb-8">
            <AppSidebarHeader :breadcrumbs="breadcrumbs" />

            <div
                v-if="flashStatus"
                class="relative z-10 mx-3 mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300 md:mx-6"
            >
                <CheckCircle2 class="size-4 shrink-0" />
                <span>{{ flashStatus }}</span>
            </div>

            <div class="relative z-10 flex flex-1 flex-col">
                <slot />
            </div>
        </AppContent>

        <!-- Android-first bottom navigation (solid surface for 60fps scrolling, zero backdrop-blur lag) -->
        <nav
            aria-label="Mobile Navigation"
            class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background shadow-[0_-2px_10px_rgba(0,0,0,0.04)] md:hidden pb-[env(safe-area-inset-bottom)]"
        >
            <div class="grid grid-cols-5 gap-0.5 px-1.5 py-1.5">
                <Link
                    v-for="item in mobileNav"
                    :key="item.title"
                    :href="item.href"
                    class="flex min-h-12 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[10px] font-medium transition-colors active:scale-95"
                    :class="
                        isCurrent(item.href)
                            ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                            : 'text-muted-foreground hover:text-foreground'
                    "
                >
                    <component :is="item.icon" class="size-5" />
                    <span class="truncate">{{ item.title }}</span>
                </Link>
            </div>
        </nav>
    </AppShell>
</template>
