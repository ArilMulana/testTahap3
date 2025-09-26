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
        Schema::create('dt_pesanan_jual', function (Blueprint $table) {
               $table->id('dpjl_id');
            $table->char('dpjl_pjl_id', 12);
            $table->char('dpjl_prd_id', 9);
            $table->double('dpjl_qty');
            $table->decimal('dpjl_harga_sblm_disc', 28, 2);
            $table->decimal('dpjl_disc', 28, 2);

            // Definisikan relasi
            $table->foreign('dpjl_pjl_id')->references('pjl_id')->on('tr_pesanan_jual')->onDelete('cascade');
            $table->foreign('dpjl_prd_id')->references('prd_id')->on('ms_produk')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('dt_pesanan_jual');
    }
};
