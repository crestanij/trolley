<script setup lang="ts">
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/vue3';

defineProps<{
    items: NavItem[];
}>();

const page = usePage<SharedData>();
const { isMobile, setOpenMobile } = useSidebar();

const handleNavClick = () => {
    if (isMobile.value) {
        setOpenMobile(false);
    }
};

const isItemActive = (href: string): boolean => {
    if (href === '/') {
        return page.url === '/' || page.url.startsWith('/shop/');
    }
    return page.url === href || page.url.startsWith(`${href}/`) || page.url.startsWith(`${href}?`);
};
</script>

<template>
    <SidebarGroup class="px-2 py-0">
        <SidebarGroupLabel>Household</SidebarGroupLabel>
        <SidebarMenu>
            <SidebarMenuItem v-for="item in items" :key="item.title">
                <SidebarMenuButton as-child :is-active="isItemActive(item.href)" :tooltip="item.title">
                    <Link :href="item.href" @click="handleNavClick">
                        <component :is="item.icon" />
                        <span>{{ item.title }}</span>
                    </Link>
                </SidebarMenuButton>
            </SidebarMenuItem>
        </SidebarMenu>
    </SidebarGroup>
</template>
