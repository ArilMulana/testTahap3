<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MsStok extends Model
{
    public $timestamps = false;
    public $incrementing = false;
    protected $table = 'ms_stok';
    
    protected $fillable = [
        'stk_gud_id',
        'stk_prd_id',
        'stk_prd_qty',
    ];

        public function produk(): BelongsTo
    {
        return $this->belongsTo(MsProduk::class, 'stk_prd_id', 'prd_id');
    }

    /**
     * Relasi ke gudang.
     */
    public function gudang(): BelongsTo
    {
        return $this->belongsTo(MsGudang::class, 'stk_gud_id', 'gud_id');
    }
}
