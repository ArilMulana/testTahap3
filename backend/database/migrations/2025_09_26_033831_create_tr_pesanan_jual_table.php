<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tr_pesanan_jual', function (Blueprint $table) {
             $table->char('pjl_id', 12)->primary();
            $table->date('pjl_tanggal');
            $table->char('pjl_gud_id', 3);
            $table->char('pjl_cus_id', 5);
            $table->char('pjl_cus_is_member', 1);
            $table->longText('pjl_catatan')->nullable();
            $table->decimal('pjl_total_harga', 28, 2);
            $table->char('pjl_void', 1)->default('N');
            $table->char('pjl_create_user', 6);
            $table->timestamp('pjl_create_at')->useCurrent();

            // Definisikan relasi
            $table->foreign('pjl_gud_id')->references('gud_id')->on('ms_gudang')->onDelete('cascade');
            $table->foreign('pjl_cus_id')->references('cus_id')->on('ms_customer')->onDelete('cascade');
            $table->foreign('pjl_create_user')->references('usr_id')->on('ms_user')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tr_pesanan_jual');
    }
};
