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
import { getXsrfHeaders } from '@/composables/useShoppingList';
import type { ShopCategoryItem, ShoppingItem } from '@/types';
import { ocr as ocrListRoute } from '@routes/lists/index';
import { bulk as bulkStoreItemsRoute } from '@routes/lists/items/index';
import { Camera, Check, ImagePlus, LoaderCircle, Plus, RotateCcw, Sparkles, X } from '@lucide/vue';
import { computed, ref, watch } from 'vue';

interface DraftOcrItem {
    uid: number;
    selected: boolean;
    name: string;
    quantity: string;
    note: string;
    shop_category_id: string | number;
}

const props = defineProps<{
    open: boolean;
    listId: number;
    shopName: string;
    useAisles: boolean;
    categories: ShopCategoryItem[];
    ocrEngine: 'gemini' | 'tesseract';
}>();

const emit = defineEmits<{
    (e: 'update:open', value: boolean): void;
    (e: 'imported', payload: { items: ShoppingItem[]; updated_at: string | null }): void;
}>();

const step = ref<'pick' | 'scanning' | 'review'>('pick');
const previewUrl = ref<string | null>(null);
const errorMessage = ref<string | null>(null);
const usedEngine = ref<'gemini' | 'tesseract'>(props.ocrEngine);
const draftItems = ref<DraftOcrItem[]>([]);
const isImporting = ref(false);
let nextUid = 1;

const cameraInputRef = ref<HTMLInputElement | null>(null);
const galleryInputRef = ref<HTMLInputElement | null>(null);

const selectedDrafts = computed(() => draftItems.value.filter((d) => d.selected && d.name.trim() !== ''));

watch(
    () => props.open,
    (isOpen) => {
        if (!isOpen) {
            resetState();
        }
    },
);

function resetState() {
    if (previewUrl.value) {
        URL.revokeObjectURL(previewUrl.value);
        previewUrl.value = null;
    }
    step.value = 'pick';
    errorMessage.value = null;
    draftItems.value = [];
    isImporting.value = false;
    if (cameraInputRef.value) cameraInputRef.value.value = '';
    if (galleryInputRef.value) galleryInputRef.value.value = '';
}

/**
 * Downscale large Android camera photos (e.g. 4000x3000) to <= 1600px JPEG
 * so uploads are fast on mobile data while keeping handwriting razor-sharp.
 */
async function compressImageIfNeeded(file: File): Promise<Blob> {
    if (typeof createImageBitmap === 'undefined') {
        return file;
    }

    try {
        const bitmap = await createImageBitmap(file);
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            bitmap.close();
            return file;
        }
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.86),
        );
        return blob ?? file;
    } catch {
        return file;
    }
}

async function handleFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    errorMessage.value = null;
    if (previewUrl.value) {
        URL.revokeObjectURL(previewUrl.value);
    }
    previewUrl.value = URL.createObjectURL(file);
    step.value = 'scanning';

    try {
        const uploadBlob = await compressImageIfNeeded(file);
        const formData = new FormData();
        formData.append('photo', uploadBlob, 'list-photo.jpg');

        const res = await fetch(ocrListRoute.url(props.listId), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...getXsrfHeaders(),
            },
            body: formData,
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.message || `Could not scan photo (${res.status})`);
        }

        usedEngine.value = data.engine === 'gemini' ? 'gemini' : 'tesseract';
        const extracted = Array.isArray(data.items) ? data.items : [];

        draftItems.value = extracted.map(
            (item: { name?: string; quantity?: string | null; note?: string | null; shop_category_id?: number | null }) => ({
                uid: nextUid++,
                selected: true,
                name: item.name ?? '',
                quantity: item.quantity ?? '',
                note: item.note ?? '',
                shop_category_id: item.shop_category_id ?? '',
            }),
        );

        step.value = 'review';
    } catch (e) {
        errorMessage.value = e instanceof Error ? e.message : 'Failed to read handwritten list.';
        step.value = 'pick';
    }
}

function addBlankRow() {
    draftItems.value.push({
        uid: nextUid++,
        selected: true,
        name: '',
        quantity: '',
        note: '',
        shop_category_id: '',
    });
}

function removeDraftRow(uid: number) {
    draftItems.value = draftItems.value.filter((d) => d.uid !== uid);
}

async function importSelectedItems() {
    if (selectedDrafts.value.length === 0 || isImporting.value) return;

    isImporting.value = true;
    errorMessage.value = null;

    try {
        const res = await fetch(bulkStoreItemsRoute.url(props.listId), {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                ...getXsrfHeaders(),
            },
            body: JSON.stringify({
                items: selectedDrafts.value.map((d) => ({
                    name: d.name.trim(),
                    quantity: d.quantity.trim() || null,
                    note: d.note.trim() || null,
                    shop_category_id: d.shop_category_id ? Number(d.shop_category_id) : null,
                })),
            }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.message || `Failed to import items (${res.status})`);
        }

        emit('imported', {
            items: Array.isArray(data.items) ? data.items : [],
            updated_at: data.updated_at ?? null,
        });
        emit('update:open', false);
    } catch (e) {
        errorMessage.value = e instanceof Error ? e.message : 'Failed to save imported items.';
    } finally {
        isImporting.value = false;
    }
}
</script>

<template>
    <Dialog :open="open" @update:open="(v) => emit('update:open', v)">
        <DialogContent class="flex max-h-[90dvh] flex-col sm:max-w-lg">
            <DialogHeader>
                <DialogTitle class="flex items-center gap-2">
                    <Camera class="size-5 text-emerald-600" />
                    <span>Scan Handwritten List</span>
                </DialogTitle>
                <DialogDescription>
                    Snap or upload a photo of a handwritten list to digitise it into <strong>{{ shopName }}</strong>.
                </DialogDescription>
            </DialogHeader>

            <!-- Hidden Android Camera & Gallery File Inputs -->
            <input
                ref="cameraInputRef"
                type="file"
                accept="image/*"
                capture="environment"
                class="hidden"
                @change="handleFileSelected"
            />
            <input
                ref="galleryInputRef"
                type="file"
                accept="image/*"
                class="hidden"
                @change="handleFileSelected"
            />

            <p
                v-if="errorMessage"
                class="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
                {{ errorMessage }}
            </p>

            <!-- STEP 1: PICK OR TAKE PHOTO -->
            <div v-if="step === 'pick'" class="space-y-3 py-2">
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                        type="button"
                        class="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-500/50 bg-emerald-500/8 px-4 py-5 text-center transition-colors hover:bg-emerald-500/15 active:scale-[0.98]"
                        @click="cameraInputRef?.click()"
                    >
                        <div class="flex size-11 items-center justify-center rounded-full bg-emerald-600 text-white">
                            <Camera class="size-5" />
                        </div>
                        <div>
                            <div class="text-sm font-semibold text-foreground">Take Photo</div>
                            <div class="text-xs text-muted-foreground">Open camera directly</div>
                        </div>
                    </button>

                    <button
                        type="button"
                        class="flex min-h-[96px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-muted/30 px-4 py-5 text-center transition-colors hover:bg-accent active:scale-[0.98]"
                        @click="galleryInputRef?.click()"
                    >
                        <div class="flex size-11 items-center justify-center rounded-full bg-secondary text-foreground">
                            <ImagePlus class="size-5" />
                        </div>
                        <div>
                            <div class="text-sm font-semibold text-foreground">Choose Photo</div>
                            <div class="text-xs text-muted-foreground">Pick from gallery</div>
                        </div>
                    </button>
                </div>

                <div class="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <Sparkles class="size-3.5 text-emerald-500" />
                    <span v-if="ocrEngine === 'gemini'">
                        Using <strong>Gemini Vision AI</strong> for high-accuracy handwriting OCR
                    </span>
                    <span v-else>
                        Using <strong>Local Tesseract OCR</strong> (add <code>GEMINI_API_KEY</code> in .env for messy handwriting)
                    </span>
                </div>
            </div>

            <!-- STEP 2: SCANNING -->
            <div v-else-if="step === 'scanning'" class="flex flex-col items-center gap-4 py-6 text-center">
                <img
                    v-if="previewUrl"
                    :src="previewUrl"
                    alt="Uploaded list preview"
                    class="max-h-44 rounded-xl border border-border object-contain shadow-xs"
                />
                <div class="flex items-center gap-2.5 text-sm font-medium">
                    <LoaderCircle class="size-5 animate-spin text-emerald-600" />
                    <span>Reading your handwritten list...</span>
                </div>
            </div>

            <!-- STEP 3: REVIEW & EDIT DETECTED ITEMS -->
            <div v-else class="flex min-h-0 flex-1 flex-col gap-3">
                <div class="flex items-center justify-between gap-2">
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <Sparkles class="size-3" />
                        {{ usedEngine === 'gemini' ? 'Gemini Vision' : 'Local Tesseract' }} · {{ draftItems.length }} found
                    </span>

                    <button
                        type="button"
                        class="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                        @click="resetState"
                    >
                        <RotateCcw class="size-3.5" />
                        <span>Rescan</span>
                    </button>
                </div>

                <div v-if="draftItems.length === 0" class="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No items were detected in that photo. Try a clearer, well-lit photo or add items manually below.
                </div>

                <div v-else class="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
                    <div
                        v-for="row in draftItems"
                        :key="row.uid"
                        class="space-y-2 rounded-xl border border-border bg-card p-2.5"
                        :class="!row.selected ? 'opacity-50' : ''"
                    >
                        <div class="flex items-center gap-2">
                            <button
                                type="button"
                                class="flex size-7 shrink-0 items-center justify-center rounded-full border-2 transition-colors"
                                :class="
                                    row.selected
                                        ? 'border-emerald-600 bg-emerald-600 text-white'
                                        : 'border-muted-foreground/45 bg-background'
                                "
                                @click="row.selected = !row.selected"
                            >
                                <Check v-if="row.selected" class="size-3.5 stroke-[3]" />
                            </button>

                            <Input
                                v-model="row.name"
                                placeholder="Item name"
                                class="h-10 flex-1 text-sm font-medium"
                            />

                            <button
                                type="button"
                                class="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                title="Remove row"
                                @click="removeDraftRow(row.uid)"
                            >
                                <X class="size-4" />
                            </button>
                        </div>

                        <div class="grid grid-cols-2 gap-2 pl-9">
                            <Input
                                v-model="row.quantity"
                                placeholder="Qty (optional)"
                                class="h-9 text-xs"
                            />
                            <select
                                v-if="useAisles && categories.length > 0"
                                v-model="row.shop_category_id"
                                class="h-9 rounded-md border border-input bg-background px-2 text-xs"
                            >
                                <option value="">Auto aisle</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                                    {{ cat.name }}
                                </option>
                            </select>
                            <Input
                                v-else
                                v-model="row.note"
                                placeholder="Note (optional)"
                                class="h-9 text-xs"
                            />
                        </div>
                    </div>
                </div>

                <Button type="button" variant="outline" size="sm" class="min-h-9 self-start gap-1.5 text-xs" @click="addBlankRow">
                    <Plus class="size-3.5" />
                    <span>Add missing item</span>
                </Button>
            </div>

            <DialogFooter v-if="step === 'review'" class="gap-2 pt-2">
                <Button type="button" variant="outline" class="min-h-11" @click="emit('update:open', false)">
                    Cancel
                </Button>
                <Button
                    type="button"
                    :disabled="isImporting || selectedDrafts.length === 0"
                    class="min-h-11 gap-1.5 !bg-emerald-600 !text-white hover:!bg-emerald-700"
                    @click="importSelectedItems"
                >
                    <LoaderCircle v-if="isImporting" class="size-4 animate-spin" />
                    <Plus v-else class="size-4" />
                    <span>Add {{ selectedDrafts.length }} Item{{ selectedDrafts.length === 1 ? '' : 's' }}</span>
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
</template>
