<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TransaksiPenjualan;
use App\Models\DtPesananJual;
use App\Models\MsCustomer;
use App\Models\MsGudang;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Http;

class TransaksiPenjualanController extends Controller
{
    /**
     * List transaksi penjualan (dengan filter opsional).
     */
    public function index(Request $request)
    {
        $query = TransaksiPenjualan::orderByDesc('pjl_tanggal');

        if ($request->filled('pjl_id')) {
            $query->where('pjl_id', 'LIKE', '%' . $request->pjl_id . '%');
        }

        if ($request->filled('pjl_cus_id')) {
            $query->where('pjl_cus_id', $request->pjl_cus_id);
        }

        if ($request->filled('pjl_gud_id')) {
            $query->where('pjl_gud_id', $request->pjl_gud_id);
        }

        $data = $query->paginate(25);

        return Http::jsonSuccess('List transaksi penjualan retrieved', [
            'transaksi_penjualan' => $data,
        ]);
    }

    /**
     * Simpan transaksi penjualan baru.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'pjl_tanggal'     => 'required|date',
            'pjl_cus_id'      => 'required|exists:ms_customer,cus_id',
            'pjl_gud_id'      => 'required|exists:ms_gudang,gud_id',
            'pjl_create_user' => 'required|exists:ms_user,usr_id',
        ]);

        if ($validator->fails()) {
            return Http::jsonError('Validasi gagal', $validator->errors(), JsonResponse::HTTP_BAD_REQUEST);
        }

        try {
            $customer = MsCustomer::find($request->pjl_cus_id);
            if (!$customer || $customer->cus_aktif !== 'Y') {
                return Http::jsonError('Customer is not active', null, JsonResponse::HTTP_BAD_REQUEST);
            }

            $gudang = MsGudang::find($request->pjl_gud_id);
            if (!$gudang || $gudang->gud_aktif !== 'Y') {
                return Http::jsonError('Gudang is not active', null, JsonResponse::HTTP_BAD_REQUEST);
            }

            $transaksi = TransaksiPenjualan::create([
                'pjl_id'            => $this->generateTransactionId(),
                'pjl_tanggal'       => $request->pjl_tanggal,
                'pjl_cus_id'        => $request->pjl_cus_id,
                'pjl_gud_id'        => $request->pjl_gud_id,
                'pjl_cus_is_member' => $customer->is_member === 'Y' ? 'Y' : 'N',
                'pjl_create_user'   => $request->pjl_create_user,
            ]);

            return Http::jsonSuccess('Transaksi berhasil disimpan', [
                'transaksi_penjualan' => $transaksi,
            ], JsonResponse::HTTP_CREATED);
        } catch (\Exception $e) {
            Log::error($e->getMessage());
            return Http::jsonError('Internal server error', null, JsonResponse::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update transaksi (contoh: ganti customer → reset diskon detail).
     */
    public function update(Request $request, $pjl_id)
    {
        $validator = Validator::make($request->all(), [
            'pjl_cus_id' => 'required|exists:ms_customer,cus_id',
        ]);

        if ($validator->fails()) {
            return Http::jsonError('Validasi gagal', $validator->errors(), JsonResponse::HTTP_BAD_REQUEST);
        }

        $transaksi = TransaksiPenjualan::find($pjl_id);
        if (!$transaksi) {
            return Http::jsonError('Transaksi tidak ditemukan', null, JsonResponse::HTTP_NOT_FOUND);
        }

        $customer = MsCustomer::find($request->pjl_cus_id);
        if (!$customer || $customer->cus_aktif !== 'Y') {
            return Http::jsonError('Customer is not active', null, JsonResponse::HTTP_BAD_REQUEST);
        }

        // update header
        $transaksi->update([
            'pjl_cus_id'        => $request->pjl_cus_id,
            'pjl_cus_is_member' => $customer->is_member === 'Y' ? 'Y' : 'N',
        ]);

        // reset semua diskon detail ke default
        $defaultDisc = $customer->is_member === 'Y' ? 2 : 0;
        DtPesananJual::where('dpjl_pjl_id', $pjl_id)
            ->update(['dpjl_disc' => $defaultDisc]);

        return Http::jsonSuccess('Customer berhasil diganti dan diskon detail direset', [
            'transaksi'    => $transaksi,
            'default_disc' => $defaultDisc,
        ]);
    }

    /**
     * Detail transaksi penjualan dengan relasi detail produk.
     */
    public function show(string $id)
    {
        $transaksi = TransaksiPenjualan::with('details.produk')->find($id);

        if (!$transaksi) {
            return Http::jsonError('Transaksi tidak ditemukan', null, JsonResponse::HTTP_NOT_FOUND);
        }

        return Http::jsonSuccess('Transaksi berhasil diambil', [
            'transaksi_penjualan' => $transaksi,
        ]);
    }

    /**
     * Generate ID transaksi unik: JL + YYMMDD + - + counter (3 digit).
     */
    private function generateTransactionId()
    {
        $prefix = 'JL' . now()->format('ymd');
        $last   = TransaksiPenjualan::where('pjl_id', 'like', $prefix . '%')
            ->orderBy('pjl_id', 'desc')
            ->first();

        $counter = 1;
        if ($last) {
            $lastCounter = (int) substr($last->pjl_id, -3);
            $counter     = $lastCounter + 1;
        }

        return $prefix . '-' . str_pad($counter, 3, '0', STR_PAD_LEFT);
    }
}
