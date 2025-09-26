export interface TrPenjualanBarangModel {
  pjl_id: string;
  pjl_tanggal: string;
  pjl_gud_id: string;
  pjl_cus_id: string;
  pjl_cus_is_member:string;
  pjl_catatan:string;
  pjl_total_harga:number;
  jl_void:string;
  pjl_create_user:string;
  details: DtPenjualanBarangModel[];
};

export interface DtPenjualanBarangModel{
  dpjl_id: string;
  dpjl_pjl_id: string;
  dpjl_prd_id: string;
  dpjl_qty: number;
  dpjl_harga_sblm_disc: number;
  dpjl_disc: number;
};