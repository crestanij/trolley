<script setup lang="ts">
import { ShoppingCart } from '@lucide/vue';
import type { HTMLAttributes } from 'vue';

interface Props {
    className?: HTMLAttributes['class'];
}

defineProps<Props>();
</script>

<template>
    <ShoppingCart :class="className" />
</template>
