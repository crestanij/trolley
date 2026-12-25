<script setup lang="ts">
import Heading from '@/components/Heading.vue';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { NavItem, SharedData } from '@/types';
import { index as adminAboutIndex } from '@routes/admin/about/index';
import { index as adminLoginLogsIndex } from '@routes/admin/login-logs/index';
import { index as adminUsersIndex } from '@routes/admin/users/index';
import { Link, usePage } from '@inertiajs/vue3';
import { Info, ShieldAlert, Users } from '@lucide/vue';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Users',
        href: adminUsersIndex.url(),
        icon: Users,
    },
    {
        title: 'Login Logs',
        href: adminLoginLogsIndex.url(),
        icon: ShieldAlert,
    },
    {
        title: 'About',
        href: adminAboutIndex.url(),
        icon: Info,
    },
];

const page = usePage<SharedData>();
const currentPath = () => page.url.split('?')[0];
</script>

<template>
    <div class="px-4 py-5 md:px-6">
        <Heading title="Admin" description="Manage household accounts, login security logs, and system information." />

        <div class="flex flex-col space-y-6 lg:flex-row lg:space-y-0 lg:space-x-10">
            <aside class="w-full max-w-xl lg:w-52">
                <nav class="flex flex-row gap-1 overflow-x-auto pb-1 lg:flex-col lg:space-y-1 lg:pb-0">
                    <Button
                        v-for="item in sidebarNavItems"
                        :key="item.href"
                        variant="ghost"
                        :class="[
                            'min-h-11 shrink-0 justify-start gap-2 lg:w-full',
                            { 'bg-muted font-semibold': currentPath() === item.href },
                        ]"
                        as-child
                    >
                        <Link :href="item.href">
                            <component :is="item.icon" v-if="item.icon" class="size-4" />
                            {{ item.title }}
                        </Link>
                    </Button>
                </nav>
            </aside>

            <Separator class="my-2 lg:hidden" />

            <div class="min-w-0 flex-1">
                <slot />
            </div>
        </div>
    </div>
</template>
