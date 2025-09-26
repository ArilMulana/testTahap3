<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TransaksiPenjualan extends Model
{
     use HasFactory;

    protected $table = 'tr_pesanan_jual'; // Sesuaikan dengan nama tabel di database

    protected $fillable = [
        'pjl_id', 'pjl_tanggal', 'pjl_cus_id', 'pjl_gud_id', 'pjl_cus_is_member', 'pjl_create_user', 'pjl_create_at'
    ];
}
