<script setup lang="ts">
import AppLogoIcon from '@/components/AppLogoIcon.vue';
</script>

<template>
    <div class="flex items-center gap-2.5">
        <div class="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-sm shadow-emerald-600/25">
            <AppLogoIcon class="size-5" />
        </div>
        <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate text-sm font-bold tracking-tight text-foreground">Trolley</span>
            <span class="truncate text-[11px] text-muted-foreground">Household Lists</span>
        </div>
    </div>
</template>
