import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, CloseButton, Dialog, Flex, FormatNumber, Heading, HStack, LocaleProvider, Portal, Spinner, Stat, Text, VStack } from "@chakra-ui/react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import { FiEdit2, FiPlus, FiTrash } from "react-icons/fi";
import { useNavigate, useParams } from "react-router";
import apiClient from "~/api/axios";
import { toaster } from "~/components/ui/toaster";
import type { DtPenjualanBarangModel, TrPenjualanBarangModel } from "~/model/transaksi-penjualan";
import ProdukList from "../produk/list";

export default function TransaksiPenjualanForm() {
  const { pjlID } = useParams();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(true);
  const [mode, setMode] = useState<"create" | "edit">("create");

  const [rowData, setRowData] = useState<DtPenjualanBarangModel[]>([]);
  const [selectedRows, setSelectedRows] = useState<DtPenjualanBarangModel[]>([]);
  const [produkDialogOpen, setProdukDialogOpen] = useState(false);

  const [tanggal, setTanggal] = useState<string>();
  const [customer, setCustomer] = useState<string>();
  const [catatan, setCatatan] = useState<string>();
  const [totalHarga, setTotalHarga] = useState<number>(0);

  const defaultColDef = useMemo<ColDef>(() => ({ filter: false }), []);
  const [colDefs, setColDefs] = useState<ColDef<DtPenjualanBarangModel>[]>([]);

  const calcTotal = () => {
    setTotalHarga(
      rowData.reduce((total, x) => {
        return total + (x.dpjl_qty * x.dpjl_harga_sblm_disc * (1 - (x.dpjl_disc ?? 0) / 100));
      }, 0)
    );
  };

  const addDetail = (prd: any) => {
    const duplicateIdx = rowData.findIndex((row) => row.dpjl_prd_id === prd.prd_id);
    if (duplicateIdx > -1) {
      toaster.warning({ description: prd.prd_nama + " sudah ditambahkan" });
      return;
    }
    setRowData([
      ...rowData,
      {
        dpjl_id: crypto.randomUUID(),
        dpjl_pjl_id: "",
        dpjl_prd_id: prd.prd_id,
        // dpjl_prd_nama: prd.prd_nama,
        dpjl_qty: 1,
        dpjl_harga_sblm_disc: 0,
        dpjl_disc: 0,
      },
    ]);
    setProdukDialogOpen(false);
  };

  const removeDetail = () => {
    if (!selectedRows || selectedRows.length == 0) {
      toaster.warning({ description: "Tidak ada baris dipilih" });
      return;
    }
    const ids = selectedRows.map((r) => r.dpjl_id);
    setRowData(rowData.filter((r) => !ids.includes(r.dpjl_id)));
  };

  const submit = async () => {
    setIsLoading(true);
    try {
      if (mode === "create") {
        const response = await apiClient(true).post("/v1/transaksi-penjualan", {
          tanggal,
          customer,
          catatan,
          details: rowData,
        });
        toaster.success({ description: "Transaksi berhasil dibuat" });
        navigate("/menu/transaksi-penjualan/" + response.data.data.pjl_id);
      } else {
        const response = await apiClient(true).put("/v1/transaksi-penjualan/" + pjlID, {
          tanggal,
          customer,
          catatan,
          details: rowData,
        });
        toaster.success({ description: "Transaksi berhasil diperbarui" });
        navigate("/menu/transaksi-penjualan/" + pjlID);
      }
    } catch (err: any) {
      console.error(err);
      toaster.error({ description: err?.response?.data?.message || "Gagal simpan transaksi" });
    } finally {
      setIsLoading(false);
    }
  };

  const getData = async () => {
    setIsReady(false);
    try {
      const response = await apiClient(true).get("/v1/transaksi-penjualan/" + pjlID);
      const trx: TrPenjualanBarangModel = response.data.data.penjualan;
      setTanggal(trx.pjl_tanggal);
      setCustomer(trx.pjl_cus_id);
      setCatatan(trx.pjl_catatan);
      setRowData(trx.details);
      setTotalHarga(trx.pjl_total_harga);
    } catch (err) {
      console.error(err);
      toaster.error({ description: "Gagal ambil data transaksi" });
    } finally {
      setIsReady(true);
    }
  };

  useEffect(() => {
    calcTotal();
  }, [rowData]);

  useEffect(() => {
    if (pjlID) {
      getData();
    }
    setMode(pjlID ? "edit" : "create");
  }, [pjlID]);

  useEffect(() => {
    setColDefs([
      { headerName: "Produk ID", field: "dpjl_prd_id", width: 120 },
      { headerName: "Nama Produk", field: "dpjl_prd_nama", width: 250 },
      { headerName: "Qty", field: "dpjl_qty", width: 80, editable: mode === "create", cellStyle: { textAlign: "right" } },
      { headerName: "Harga", field: "dpjl_harga_sblm_disc", width: 120, editable: mode === "create", cellStyle: { textAlign: "right" }, cellRenderer: (params: any) => (
        <LocaleProvider locale="id-ID">
          <FormatNumber value={params.node.data.dpjl_harga_sblm_disc} />
        </LocaleProvider>
      ) },
      { headerName: "Diskon (%)", field: "dpjl_disc", width: 100, editable: mode === "create", cellStyle: { textAlign: "right" } },
      { headerName: "Subtotal", field: "dpjl_harga_sblm_disc", width: 120, cellStyle: { textAlign: "right" }, cellRenderer: (params: any) => (
        <LocaleProvider locale="id-ID">
          <FormatNumber value={params.node.data.dpjl_qty * params.node.data.dpjl_harga_sblm_disc * (1 - (params.node.data.dpjl_disc ?? 0) / 100)} />
        </LocaleProvider>
      ) },
    ]);
  }, [mode]);

  if (!isReady) {
    return (
      <Flex align="center" justify="center" minH="100vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  return (
    <VStack>
      <HStack justify="space-between" align="center" width="full" bg="white" padding={3} borderWidth={1}>
        <VStack align="start" width="full">
          <Heading>Transaksi Penjualan</Heading>
          <Button size="sm" bg="cyan.600" onClick={() => navigate("/menu/transaksi-penjualan")}>
            List
          </Button>
        </VStack>
        <Box width={150} bg="green.500" padding={2} borderRadius={4}>
          <Stat.Root>
            <Stat.Label color="white">Total</Stat.Label>
            <Stat.ValueText color="white">
              <LocaleProvider locale="id-ID">
                <FormatNumber value={totalHarga} />
              </LocaleProvider>
            </Stat.ValueText>
          </Stat.Root>
        </Box>
      </HStack>

      <HStack bg="white" width="full" align="start" gap={0}>
        {/* Detail Section */}
        <VStack flex="1" borderWidth={1} padding={4} height="calc(100vh - 200px)" align="start">
          <HStack width="full" justify="space-between" borderBottomWidth={1} paddingY={3}>
            <Text fontWeight="bold">Detail Barang</Text>
          </HStack>

          {mode === "create" && (
            <HStack>
              <Button size="xs" bg="cyan.600" onClick={() => setProdukDialogOpen(true)}>
                <FiPlus />
              </Button>
              <Button size="xs" bg="red.600" onClick={removeDetail}>
                <FiTrash />
              </Button>
            </HStack>
          )}

          <Box width="full" height="calc(100vh - 250px)">
            <AgGridReact
              theme="ag-theme-alpine"
              rowData={rowData}
              defaultColDef={defaultColDef}
              columnDefs={colDefs}
              rowSelection="multiple"
              onSelectionChanged={(e) => setSelectedRows(e.api.getSelectedRows())}
              onCellValueChanged={calcTotal}
            />
          </Box>

          {mode === "create" && (
            <HStack justify="end" width="full">
              <Button bg="cyan.600" size="sm" isLoading={isLoading} onClick={submit}>
                Simpan
              </Button>
            </HStack>
          )}
        </VStack>

        {/* Dialog Produk */}
        <Dialog.Root size="xl" open={produkDialogOpen}>
          <Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.Header>
                  <Dialog.Title>Produk</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body paddingBottom={16}>
                  <ProdukList onRowDoubleClicked={addDetail} />
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.ActionTrigger asChild>
                    <Button variant="outline" size="sm" onClick={() => setProdukDialogOpen(false)}>Batal</Button>
                  </Dialog.ActionTrigger>
                </Dialog.Footer>
                <Dialog.CloseTrigger asChild>
                  <CloseButton size="sm" onClick={() => setProdukDialogOpen(false)} />
                </Dialog.CloseTrigger>
              </Dialog.Content>
            </Dialog.Positioner>
          </Portal>
        </Dialog.Root>
      </HStack>
    </VStack>
  );
}
