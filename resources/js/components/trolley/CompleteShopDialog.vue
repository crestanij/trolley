<script setup lang="ts">
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { complete as completeListRoute } from '@routes/lists/index';
import { useForm } from '@inertiajs/vue3';
import { CheckCheck } from '@lucide/vue';
import { watch } from 'vue';

const props = defineProps<{
    open: boolean;
    listId: number;
    shopName: string;
    remainingCount: number;
}>();

const emit = defineEmits<{
    (e: 'update:open', value: boolean): void;
}>();

const form = useForm({
    carry_over_unchecked: true as boolean,
    notes: '',
});

watch(
    () => props.open,
    (isOpen) => {
        if (isOpen) {
            form.carry_over_unchecked = props.remainingCount > 0;
            form.notes = '';
        }
    },
);

function submitComplete() {
    form.post(completeListRoute.url(props.listId), {
        onSuccess: () => {
            emit('update:open', false);
        },
    });
}
</script>

<template>
    <Dialog :open="open" @update:open="(v) => emit('update:open', v)">
        <DialogContent class="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Complete {{ shopName }} Shop?</DialogTitle>
                <DialogDescription>
                    This archives the finished list to History and starts a fresh active list for {{ shopName }}.
                </DialogDescription>
            </DialogHeader>

            <form class="space-y-4" @submit.prevent="submitComplete">
                <div
                    v-if="remainingCount > 0"
                    class="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5"
                >
                    <p class="text-sm font-semibold text-amber-800 dark:text-amber-200">
                        {{ remainingCount }} item(s) haven't been ticked off yet.
                    </p>
                    <label class="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
                        <input
                            v-model="form.carry_over_unchecked"
                            type="checkbox"
                            class="size-5 rounded border-border accent-emerald-600"
                        />
                        <span>Carry over unchecked items to the fresh list</span>
                    </label>
                </div>

                <div class="space-y-1.5">
                    <Label for="complete-notes">Optional Trip Note</Label>
                    <Input
                        id="complete-notes"
                        v-model="form.notes"
                        placeholder="e.g. Weekly big shop, BBQ supplies..."
                        class="h-11"
                    />
                </div>

                <DialogFooter class="gap-2">
                    <Button type="button" variant="outline" class="min-h-11" @click="emit('update:open', false)">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        :disabled="form.processing"
                        class="min-h-11 gap-1.5 !bg-emerald-600 !text-white hover:!bg-emerald-700"
                    >
                        <CheckCheck class="size-4" />
                        <span>Complete & Start Fresh</span>
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    </Dialog>
</template>
