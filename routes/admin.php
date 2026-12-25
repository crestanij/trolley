<?php

use App\Http\Controllers\Admin\AboutController;
use App\Http\Controllers\Admin\LoginLogController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/users')->name('index');

    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::patch('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::post('/users/{user}/reset-password', [UserController::class, 'resetPassword'])->name('users.reset-password');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    Route::get('/login-logs', [LoginLogController::class, 'index'])->name('login-logs.index');
    Route::delete('/login-logs', [LoginLogController::class, 'clear'])->name('login-logs.clear');

    Route::get('/about', [AboutController::class, 'index'])->name('about.index');
});
