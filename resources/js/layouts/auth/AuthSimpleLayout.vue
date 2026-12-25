<script setup lang="ts">
import AppLogo from '@/components/AppLogo.vue';
import { useAppearance } from '@/composables/useAppearance';
import { index as shopIndex } from '@routes/shop/index';
import { Link } from '@inertiajs/vue3';

defineProps<{
    title?: string;
    description?: string;
}>();

useAppearance();
</script>

<template>
    <div class="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-50/70 via-background to-sky-50/60 p-4 sm:p-6 dark:from-emerald-950/30 dark:via-background dark:to-slate-950">
        <div class="relative z-10 w-full max-w-sm">
            <div class="flex flex-col gap-6 rounded-2xl border border-border bg-card/95 p-6 shadow-xl backdrop-blur-xl sm:p-8">
                <div class="flex flex-col items-center gap-4">
                    <Link :href="shopIndex.url()" class="flex flex-col items-center gap-2 font-medium">
                        <AppLogo />
                        <span class="sr-only">{{ title }}</span>
                    </Link>
                    <div class="space-y-1 text-center">
                        <h1 class="text-xl font-semibold tracking-tight">{{ title }}</h1>
                        <p class="text-center text-sm text-muted-foreground">{{ description }}</p>
                    </div>
                </div>
                <slot />
            </div>
        </div>
    </div>
</template>
