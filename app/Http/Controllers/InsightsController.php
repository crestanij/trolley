<?php

namespace App\Http\Controllers;

use App\Services\TrolleyService;
use Inertia\Inertia;
use Inertia\Response;

class InsightsController extends Controller
{
    public function __construct(private readonly TrolleyService $trolley) {}

    public function __invoke(): Response
    {
        return Inertia::render('Insights', [
            'insights' => $this->trolley->buildInsights(),
        ]);
    }
}
