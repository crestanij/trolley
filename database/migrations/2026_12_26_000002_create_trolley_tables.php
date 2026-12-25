<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('shops', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 120)->unique();
            $table->string('icon', 40)->default('shopping-cart');
            $table->string('color', 20)->default('emerald');
            $table->boolean('use_aisles')->default(false);
            $table->integer('sort_order')->default(0);
            $table->boolean('is_archived')->default(false);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('shop_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete();
            $table->string('name', 80);
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->unique(['shop_id', 'name']);
        });

        Schema::create('shopping_lists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete();
            $table->string('title', 120)->nullable();
            $table->string('status', 20)->default('active');
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('completed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['shop_id', 'status']);
        });

        Schema::create('shopping_list_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shopping_list_id')->constrained('shopping_lists')->cascadeOnDelete();
            $table->foreignId('shop_category_id')->nullable()->constrained('shop_categories')->nullOnDelete();
            $table->string('name', 150);
            $table->string('quantity', 40)->nullable();
            $table->string('note', 255)->nullable();
            $table->boolean('is_checked')->default(false);
            $table->timestamp('checked_at')->nullable();
            $table->foreignId('checked_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('added_by')->nullable()->constrained('users')->nullOnDelete();
            $table->integer('sort_order')->default(0);
            $table->timestamps();

            $table->index(['shopping_list_id', 'is_checked']);
        });

        Schema::create('shop_item_catalog', function (Blueprint $table) {
            $table->id();
            $table->foreignId('shop_id')->constrained('shops')->cascadeOnDelete();
            $table->string('name', 150);
            $table->string('normalized_name', 150);
            $table->foreignId('default_category_id')->nullable()->constrained('shop_categories')->nullOnDelete();
            $table->string('default_quantity', 40)->nullable();
            $table->unsignedInteger('times_added')->default(1);
            $table->timestamp('last_added_at')->nullable();
            $table->timestamps();

            $table->unique(['shop_id', 'normalized_name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shop_item_catalog');
        Schema::dropIfExists('shopping_list_items');
        Schema::dropIfExists('shopping_lists');
        Schema::dropIfExists('shop_categories');
        Schema::dropIfExists('shops');
    }
};
