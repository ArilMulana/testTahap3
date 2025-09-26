<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DtPesananJual;
use App\Models\TransaksiPenjualan;
use App\Models\MsProduk;
use App\Models\MsCustomer;
use App\Models\MsStok;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Http;

class DtPesananJualController extends Controller
{
    /**
     * Tambahkan produk ke transaksi penjualan tertentu.
     */
    public function store(Request $request, $pjl_id)
    {
        $validator = Validator::make($request->all(), [
            'products' => 'required|array|min:1',
            'products.*.prd_id' => 'required|exists:ms_produk,prd_id',
            'products.*.qty' => 'nullable|numeric|min:1',
            'products.*.harga' => 'nullable|numeric|min:0',
            'products.*.disc' => 'nullable|numeric|min:0|max:50',
        ]);

        if ($validator->fails()) {
            return Http::jsonError('Validasi gagal', $validator->errors(), JsonResponse::HTTP_BAD_REQUEST);
        }

        $transaksi = TransaksiPenjualan::find($pjl_id);
        if (!$transaksi) {
            return Http::jsonError('Transaksi tidak ditemukan', null, JsonResponse::HTTP_NOT_FOUND);
        }

        $customer = MsCustomer::find($transaksi->pjl_cus_id);
        $addedProducts = [];

        foreach ($request->products as $productData) {
            $produk = MsProduk::find($productData['prd_id']);

            // validasi produk aktif
            if ($produk->prd_aktif !== 'Y') {
                return Http::jsonError("Produk {$produk->prd_nama} tidak aktif", null, JsonResponse::HTTP_BAD_REQUEST);
            }

            // cek duplikat
            $exists = DtPesananJual::where('dpjl_pjl_id', $pjl_id)
                ->where('dpjl_prd_id', $produk->prd_id)
                ->exists();
            if ($exists) {
                return Http::jsonError("Produk {$produk->prd_nama} sudah ada di transaksi", null, JsonResponse::HTTP_BAD_REQUEST);
            }

            // qty & harga
            $qty = $productData['qty'] ?? $produk->prd_min_pesanan;
            $harga = $productData['harga'] ?? $produk->prd_hargadef;

            // validasi harga minimum
            if ($harga < $produk->prd_hargamin) {
                return Http::jsonError("Harga untuk {$produk->prd_nama} tidak boleh lebih rendah dari harga minimum ({$produk->prd_hargamin})", null, JsonResponse::HTTP_BAD_REQUEST);
            }

            // validasi stok
            $stok = MsStok::where('stk_gud_id', $transaksi->pjl_gud_id)
                ->where('stk_prd_id', $produk->prd_id)
                ->first();

            if (!$stok || $stok->stk_prd_qty < $qty) {
                return Http::jsonError("Stok {$produk->prd_nama} tidak mencukupi", null, JsonResponse::HTTP_BAD_REQUEST);
            }

            // diskon default
            if ($customer->is_member === 'Y') {
                $disc = $productData['disc'] ?? 2;
            } else {
                $disc = 0;
            }

            if ($disc < 0 || $disc > 50) {
                return Http::jsonError("Diskon harus antara 0% - 50%", null, JsonResponse::HTTP_BAD_REQUEST);
            }

            // simpan detail pesanan
            $detail = DtPesananJual::create([
                'dpjl_pjl_id' => $pjl_id,
                'dpjl_prd_id' => $produk->prd_id,
                'dpjl_qty' => $qty,
                'dpjl_harga_sblm_disc' => $harga,
                'dpjl_disc' => $disc,
            ]);

            // kurangi stok gudang
            $stok->decrement('stk_prd_qty', $qty);

            $addedProducts[] = $detail;
        }

        return $this->calculateTotals($pjl_id, 'Produk berhasil ditambahkan');
    }

    /**
     * Tampilkan semua detail produk + total keseluruhan.
     */
    public function index($pjl_id)
    {
        return $this->calculateTotals($pjl_id, 'List detail produk');
    }

    /**
     * Hapus produk dari transaksi.
     */
    public function destroy($pjl_id, $dpjl_id)
    {
        $detail = DtPesananJual::where('dpjl_pjl_id', $pjl_id)
            ->where('dpjl_id', $dpjl_id)
            ->first();

        if (!$detail) {
            return Http::jsonError('Detail produk tidak ditemukan', null, JsonResponse::HTTP_NOT_FOUND);
        }

        $detail->delete();

        return $this->calculateTotals($pjl_id, 'Detail produk berhasil dihapus');
    }

    /**
     * Helper: hitung subtotal per item & total keseluruhan.
     */
    private function calculateTotals($pjl_id, $message)
    {
        $details = DtPesananJual::with('produk')
            ->where('dpjl_pjl_id', $pjl_id)
            ->get();

        $total_before_disc = 0;
        $total_disc = 0;
        $total_final = 0;

        $detailsFormatted = $details->map(function ($item) use (&$total_before_disc, &$total_disc, &$total_final) {
            $subtotal_before = $item->dpjl_qty * $item->dpjl_harga_sblm_disc;
            $subtotal_disc = $subtotal_before * ($item->dpjl_disc / 100);
            $subtotal_after = $subtotal_before - $subtotal_disc;

            // akumulasi
            $total_before_disc += $subtotal_before;
            $total_disc += $subtotal_disc;
            $total_final += $subtotal_after;

            return [
                'dpjl_id' => $item->dpjl_id,
                'prd_id' => $item->dpjl_prd_id,
                'prd_nama' => $item->produk->prd_nama ?? null,
                'qty' => $item->dpjl_qty,
                'harga' => number_format($item->dpjl_harga_sblm_disc, 2),
                'disc' => $item->dpjl_disc,
                'subtotal_before_disc' => number_format($subtotal_before, 2),
                'subtotal_after_disc' => number_format($subtotal_after, 2),
            ];
        });

        return Http::jsonSuccess($message, [
            'totals' => [
                'total_before_disc' => number_format($total_before_disc, 2),
                'total_disc' => number_format($total_disc, 2),
                'total_final' => number_format($total_final, 2),
            ],
            'details' => $detailsFormatted,
        ]);
    }
}
