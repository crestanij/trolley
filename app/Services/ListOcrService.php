<?php

namespace App\Services;

use App\Models\Shop;
use App\Models\ShopCategory;
use App\Models\ShopItemCatalog;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Symfony\Component\Process\Process;

class ListOcrService
{
    public function __construct(private readonly TrolleyService $trolley) {}

    public function hasGeminiConfigured(): bool
    {
        $key = config('services.gemini.api_key');

        return is_string($key) && trim($key) !== '';
    }

    /**
     * Extract shopping list items from an uploaded handwritten/printed list photo.
     * Uses Gemini Vision API when GEMINI_API_KEY is configured, otherwise falls back to local Tesseract OCR.
     *
     * @return array{
     *   engine: 'gemini'|'tesseract',
     *   items: list<array{name: string, quantity: ?string, note: ?string, shop_category_id: ?int}>,
     *   raw_text: ?string
     * }
     */
    public function extractItems(UploadedFile $photo, Shop $shop): array
    {
        if ($this->hasGeminiConfigured()) {
            return $this->extractWithGemini($photo, $shop);
        }

        return $this->extractWithTesseract($photo, $shop);
    }

    /**
     * @return array{
     *   engine: 'gemini',
     *   items: list<array{name: string, quantity: ?string, note: ?string, shop_category_id: ?int}>,
     *   raw_text: ?string
     * }
     */
    private function extractWithGemini(UploadedFile $photo, Shop $shop): array
    {
        $apiKey = trim((string) config('services.gemini.api_key'));
        $model = trim((string) config('services.gemini.model', 'gemini-2.5-flash')) ?: 'gemini-2.5-flash';

        $bytes = file_get_contents($photo->getRealPath());
        if ($bytes === false || $bytes === '') {
            throw new RuntimeException('Could not read uploaded image.');
        }

        $mimeType = $photo->getMimeType() ?: 'image/jpeg';
        $categories = $shop->use_aisles ? $shop->categories()->get(['id', 'name']) : collect();
        $categoryNames = $categories->pluck('name')->values()->all();

        $aisleInstruction = count($categoryNames) > 0
            ? 'For each item, set "category" to the best matching aisle from this exact list: '
                .json_encode($categoryNames).', or null if none fit.'
            : 'Set "category" to null for all items.';

        $prompt = <<<PROMPT
You are transcribing a photo of a handwritten or printed shopping list for "{$shop->name}".
Extract every shopping item that is NOT crossed out. Ignore dates, page titles, headers, or scribbled-out items.
Return ONLY valid JSON matching this schema:
{
  "items": [
    {
      "name": "Clean item name (e.g. Milk, Bananas, Dishwashing Liquid)",
      "quantity": "Optional quantity/unit (e.g. 2x, 500g, 1L) or null",
      "note": "Optional short note (e.g. unsalted, green ones, brand) or null",
      "category": "Exact aisle name or null"
    }
  ]
}
{$aisleInstruction}
Keep item names concise, properly capitalized, and ready to tick off while shopping.
PROMPT;

        $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent";

        $response = Http::timeout(30)
            ->withHeaders(['x-goog-api-key' => $apiKey])
            ->post($endpoint, [
                'contents' => [
                    [
                        'parts' => [
                            ['text' => $prompt],
                            [
                                'inline_data' => [
                                    'mime_type' => $mimeType,
                                    'data' => base64_encode($bytes),
                                ],
                            ],
                        ],
                    ],
                ],
                'generationConfig' => [
                    'temperature' => 0.1,
                    'responseMimeType' => 'application/json',
                ],
            ]);

        if (! $response->successful()) {
            $errorMsg = $response->json('error.message') ?? "HTTP {$response->status()}";
            throw new RuntimeException("Gemini Vision OCR failed: {$errorMsg}");
        }

        $text = (string) ($response->json('candidates.0.content.parts.0.text') ?? '');
        $decoded = $this->decodeJsonPayload($text);

        $rawItems = is_array($decoded['items'] ?? null) ? $decoded['items'] : [];
        $categoryMap = $categories->mapWithKeys(fn (ShopCategory $c): array => [
            mb_strtolower(trim($c->name)) => $c->id,
        ]);
        $catalogMap = $this->catalogCategoryMap($shop);

        $items = [];
        foreach ($rawItems as $entry) {
            if (! is_array($entry)) {
                continue;
            }
            $name = trim((string) ($entry['name'] ?? ''));
            if ($name === '') {
                continue;
            }

            $quantity = isset($entry['quantity']) && is_string($entry['quantity']) && trim($entry['quantity']) !== ''
                ? mb_substr(trim($entry['quantity']), 0, 40)
                : null;
            $note = isset($entry['note']) && is_string($entry['note']) && trim($entry['note']) !== ''
                ? mb_substr(trim($entry['note']), 0, 255)
                : null;

            $categoryId = null;
            if ($shop->use_aisles) {
                $catName = isset($entry['category']) && is_string($entry['category'])
                    ? mb_strtolower(trim($entry['category']))
                    : '';
                if ($catName !== '' && $categoryMap->has($catName)) {
                    $categoryId = $categoryMap->get($catName);
                } else {
                    $normalized = $this->trolley->normalizeItemName($name);
                    $categoryId = $catalogMap[$normalized] ?? null;
                }
            }

            $items[] = [
                'name' => mb_substr($name, 0, 150),
                'quantity' => $quantity,
                'note' => $note,
                'shop_category_id' => $categoryId,
            ];
        }

        return [
            'engine' => 'gemini',
            'items' => $items,
            'raw_text' => null,
        ];
    }

    /**
     * @return array{
     *   engine: 'tesseract',
     *   items: list<array{name: string, quantity: ?string, note: ?string, shop_category_id: ?int}>,
     *   raw_text: ?string
     * }
     */
    private function extractWithTesseract(UploadedFile $photo, Shop $shop): array
    {
        $realPath = $photo->getRealPath();
        if (! is_string($realPath) || ! file_exists($realPath)) {
            throw new RuntimeException('Could not access uploaded image for local OCR.');
        }

        $process = new Process(['tesseract', $realPath, 'stdout', '--psm', '6', '-l', 'eng']);
        $process->setTimeout(25);

        try {
            $process->run();
        } catch (\Throwable $e) {
            throw new RuntimeException(
                'Local Tesseract OCR is not available on this server. Set GEMINI_API_KEY in .env (recommended for handwriting) or install tesseract-ocr.',
                0,
                $e,
            );
        }

        if (! $process->isSuccessful()) {
            $stderr = trim($process->getErrorOutput());
            if (str_contains(mb_strtolower($stderr), 'not found') || str_contains(mb_strtolower($stderr), 'not recognized')) {
                throw new RuntimeException(
                    'Local Tesseract OCR is not installed here. Set GEMINI_API_KEY in .env (recommended for handwriting) or deploy via Docker (which includes Tesseract).',
                );
            }
            throw new RuntimeException('Local OCR failed: '.($stderr ?: 'unknown error'));
        }

        $rawText = trim($process->getOutput());
        $items = $this->parseRawTextToItems($rawText, $shop);

        return [
            'engine' => 'tesseract',
            'items' => $items,
            'raw_text' => $rawText,
        ];
    }

    /**
     * Parse plain OCR text lines into structured shopping items (splitting bullets & leading quantities).
     *
     * @return list<array{name: string, quantity: ?string, note: ?string, shop_category_id: ?int}>
     */
    public function parseRawTextToItems(string $rawText, Shop $shop): array
    {
        $lines = preg_split('/\r\n|\r|\n/', $rawText) ?: [];
        $catalogMap = $shop->use_aisles ? $this->catalogCategoryMap($shop) : [];
        $items = [];
        $seen = [];

        foreach ($lines as $line) {
            // Strip leading bullets, checkboxes, numbers like "1.", "- ", "* ", "• ", "[ ] "
            $cleaned = preg_replace('/^\s*(?:[-*•·◦▪▫✓✔☑☐\[\]\(\)]+|\d+[.)])\s*/u', '', $line) ?? $line;
            $cleaned = preg_replace('/\s+/', ' ', trim($cleaned)) ?? trim($cleaned);

            // Skip empty or pure punctuation / 1-char OCR noise
            if (mb_strlen($cleaned) < 2 || ! preg_match('/[\p{L}\p{N}]/u', $cleaned)) {
                continue;
            }

            $quantity = null;
            $name = $cleaned;

            // Match leading quantity like "2x Milk", "3 Bananas", "500g Mince", "1.5L Oat Milk"
            if (preg_match('/^(\d+(?:[.,]\d+)?\s*(?:x|kg|g|ml|l|pack|packs|pkt|tin|tins|can|cans|jar|jars|bag|bags|box|boxes|bunch|bunches|loaf|loaves)?)\s+(.+)$/iu', $cleaned, $m)) {
                $candidateQty = trim($m[1]);
                $candidateName = trim($m[2]);
                if (mb_strlen($candidateName) >= 2 && preg_match('/\p{L}/u', $candidateName)) {
                    $quantity = mb_substr($candidateQty, 0, 40);
                    $name = $candidateName;
                }
            }

            // Title-case all-lowercase lines gently without mangling acronyms
            if ($name === mb_strtolower($name)) {
                $name = mb_strtoupper(mb_substr($name, 0, 1)).mb_substr($name, 1);
            }

            $normalized = $this->trolley->normalizeItemName($name);
            if ($normalized === '' || isset($seen[$normalized])) {
                continue;
            }
            $seen[$normalized] = true;

            $items[] = [
                'name' => mb_substr($name, 0, 150),
                'quantity' => $quantity,
                'note' => null,
                'shop_category_id' => $catalogMap[$normalized] ?? null,
            ];
        }

        return $items;
    }

    /**
     * @return array<string, int|null>
     */
    private function catalogCategoryMap(Shop $shop): array
    {
        return ShopItemCatalog::query()
            ->where('shop_id', $shop->id)
            ->whereNotNull('default_category_id')
            ->pluck('default_category_id', 'normalized_name')
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJsonPayload(string $text): array
    {
        $trimmed = trim($text);
        if (str_starts_with($trimmed, '```')) {
            $trimmed = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $trimmed) ?? $trimmed;
        }

        $decoded = json_decode($trimmed, true);
        if (is_array($decoded)) {
            return $decoded;
        }

        if (preg_match('/\{.*\}/s', $trimmed, $m)) {
            $decoded = json_decode($m[0], true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return ['items' => []];
    }
}
