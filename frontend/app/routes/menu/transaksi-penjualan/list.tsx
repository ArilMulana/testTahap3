import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { Alert, Box, ButtonGroup, FormatNumber, HStack, IconButton, LocaleProvider, Pagination } from "@chakra-ui/react";
import { AgGridReact } from "ag-grid-react";
import { useParams } from "react-router";
import axios from "axios";
import { LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { type ColDef, type RowDoubleClickedEvent } from "ag-grid-community";
import { defaultTheme } from "~/ag-grid/theme";
import { type DtPenjualanBarangModel } from "~/model/transaksi-penjualan";

export type DetailTransaksiListRef = {
  refresh: () => void;
};

type Props = {
  onRowDoubleClicked?: (row: DtPenjualanBarangModel) => void;
};

const DetailTransaksiList = forwardRef<DetailTransaksiListRef, Props>(
  ({ onRowDoubleClicked }, ref) => {
    const { pjlID } = useParams();
    const [error, setError] = useState<string>();
    const [filters, setFilters] = useState<any>();
    const [rowData, setRowData] = useState<DtPenjualanBarangModel[]>([]);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [perPage, setPerPage] = useState<number>(25);
    const [total, setTotal] = useState<number>(0);

    const defaultColDef = useMemo<ColDef>(() => {
      return {
        filter: true,
        sortable: true,
        resizable: true,
        suppressMenu: true,
        floatingFilter: true,
        suppressFloatingFilterButton: true,
      };
    }, []);

    const icons = useMemo(() => {
      return { filter: " " };
    }, []);

    const [colDefs] = useState<ColDef<DtPenjualanBarangModel>[]>([
  {
    headerName: "ID Detail",
    field: "dpjl_id",
    width: 150,
  },
  {
    headerName: "Produk",
    field: "dpjl_prd_id",
    width: 150,
  },
  {
    headerName: "Qty",
    field: "dpjl_qty",
    width: 100,
    filter: "agNumberColumnFilter",
  },
  {
    headerName: "Harga",
    field: "dpjl_harga_sblm_disc",
    width: 150,
    cellStyle: { textAlign: "right" },
    cellRenderer: (params: any) => (
      <LocaleProvider locale="id-ID">
        <FormatNumber value={params.data.dpjl_harga_sblm_disc} />
      </LocaleProvider>
    ),
  },
  {
    headerName: "Disc (%)",
    field: "dpjl_disc",
    width: 120,
  },
  {
    headerName: "Subtotal",
    width: 180,
    filter: false,
    cellStyle: { textAlign: "right" },
    valueGetter: (params) => {
      const d = params.data as DtPenjualanBarangModel;
      return d.dpjl_qty * d.dpjl_harga_sblm_disc * (1 - d.dpjl_disc / 100);
    },
    cellRenderer: (params: any) => (
      <LocaleProvider locale="id-ID">
        <FormatNumber value={params.value} />
      </LocaleProvider>
    ),
  },
]);


    const getDetails = async () => {
      try {
        const res = await axios.get(`/api/v1/transaksi-penjualan/${pjlID}/details`, {
          params: {
            page: currentPage,
            ...(filters && filters),
          },
        });

        const responseData = res.data;
        if (!responseData.status) {
          setError(responseData.message);
        } else {
          setRowData(responseData.data.details.data);
          setTotal(responseData.data.details.total);
          setPerPage(responseData.data.details.per_page);
        }
      } catch (err: any) {
        console.error(err);
        setError("Gagal memuat data detail transaksi");
      }
    };

    const onFilterChanged = (event: any) => {
      let filters: any = {};
      let filterModels = event.api.getFilterModel();
      for (let key of Object.keys(filterModels)) {
        filters[key] = filterModels[key].filter;
      }
      setFilters(filters);
      setCurrentPage(1);
    };

    useEffect(() => {
      getDetails();
    }, []);

    useEffect(() => {
      getDetails();
    }, [currentPage, filters]);

    useImperativeHandle(ref, () => ({
      refresh: () => {
        getDetails();
      },
    }));

    const alertError = () => {
      if (!error) return "";
      return (
        <Alert.Root status="error" marginY={2}>
          <Alert.Indicator />
          <Alert.Title>{error}</Alert.Title>
        </Alert.Root>
      );
    };

    return (
      <Box height="calc(100vh - 250px)" width="full">
        {alertError()}
        <AgGridReact
          theme={defaultTheme}
          rowData={rowData}
          defaultColDef={defaultColDef}
          columnDefs={colDefs}
          icons={icons}
          onFilterChanged={onFilterChanged}
          onRowDoubleClicked={(event: RowDoubleClickedEvent) => onRowDoubleClicked?.(event.data)}
        />
        <HStack width="full" marginY={2} justify="end">
          <Pagination.Root count={total} pageSize={perPage} defaultPage={1} key="sm">
            <ButtonGroup variant="ghost" size="sm">
              <Pagination.PrevTrigger asChild>
                <IconButton onClick={() => setCurrentPage(currentPage - 1)}>
                  <LuChevronLeft />
                </IconButton>
              </Pagination.PrevTrigger>

              <Pagination.Items
                render={(page) => (
                  <IconButton variant={{ base: "ghost", _selected: "solid" }} onClick={() => setCurrentPage(page.value)}>
                    {page.value}
                  </IconButton>
                )}
              />

              <Pagination.NextTrigger asChild>
                <IconButton onClick={() => setCurrentPage(currentPage + 1)}>
                  <LuChevronRight />
                </IconButton>
              </Pagination.NextTrigger>
            </ButtonGroup>
          </Pagination.Root>
        </HStack>
      </Box>
    );
  }
);

export default DetailTransaksiList;
