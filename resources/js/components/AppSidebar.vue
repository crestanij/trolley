<script setup lang="ts">
import AppLogo from '@/components/AppLogo.vue';
import NavMain from '@/components/NavMain.vue';
import NavUser from '@/components/NavUser.vue';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import type { NavItem, SharedData } from '@/types';
import { index as adminIndex } from '@routes/admin/index';
import { index as builderIndex } from '@routes/builder/index';
import { index as historyIndex } from '@routes/history/index';
import { index as insightsIndex } from '@routes/insights/index';
import { index as shopIndex } from '@routes/shop/index';
import { index as shopsIndex } from '@routes/shops/index';
import { Link, usePage } from '@inertiajs/vue3';
import { BarChart3, ClipboardList, History, ShieldCheck, ShoppingCart, Store } from '@lucide/vue';
import { computed } from 'vue';

const page = usePage<SharedData>();
const { isMobile, setOpenMobile } = useSidebar();

const closeMobileNav = () => {
    if (isMobile.value) {
        setOpenMobile(false);
    }
};

const mainNavItems = computed<NavItem[]>(() => {
    const items: NavItem[] = [
        {
            title: 'Shop',
            href: shopIndex.url(),
            icon: ShoppingCart,
        },
        {
            title: 'List Builder',
            href: builderIndex.url(),
            icon: ClipboardList,
        },
        {
            title: 'Shops',
            href: shopsIndex.url(),
            icon: Store,
        },
        {
            title: 'History',
            href: historyIndex.url(),
            icon: History,
        },
        {
            title: 'Insights',
            href: insightsIndex.url(),
            icon: BarChart3,
        },
    ];

    if (page.props.auth?.user?.is_admin) {
        items.push({
            title: 'Admin',
            href: adminIndex.url(),
            icon: ShieldCheck,
        });
    }

    return items;
});
</script>

<template>
    <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg" as-child>
                        <Link :href="shopIndex.url()" @click="closeMobileNav">
                            <AppLogo />
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
            <NavMain :items="mainNavItems" />
        </SidebarContent>

        <SidebarFooter>
            <NavUser />
        </SidebarFooter>
    </Sidebar>
    <slot />
</template>
