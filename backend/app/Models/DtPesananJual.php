<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DtPesananJual extends Model
{
     protected $table = 'dt_pesanan_jual';
    protected $primaryKey = 'dpjl_id';
    public $timestamps = false;

    protected $fillable = [
        'dpjl_pjl_id',
        'dpjl_prd_id',
        'dpjl_qty',
        'dpjl_harga_sblm_disc',
        'dpjl_disc'
    ];

    public function produk()
    {
        return $this->belongsTo(MsProduk::class, 'dpjl_prd_id', 'prd_id');
    }

    public function pesanan()
    {
        return $this->belongsTo(TransaksiPenjualan::class, 'dpjl_pjl_id', 'pjl_id');
    }
}
