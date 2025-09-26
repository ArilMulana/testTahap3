import { VStack, HStack, Heading, Button } from "@chakra-ui/react";
import DetailTransaksiList, { type DetailTransaksiListRef } from "./list";
import { useRef, useState } from "react";
import { FiPlus } from "react-icons/fi";
import { useNavigate, useParams } from "react-router";
import { type DtPenjualanBarangModel } from "~/model/transaksi-penjualan";

export default function DetailTransaksiIndex() {
  const { pjlID } = useParams();
  const [activeData, setActiveData] = useState<DtPenjualanBarangModel | null>(null);
  const listRef = useRef<DetailTransaksiListRef>(null);
  const navigate = useNavigate();

  const onNewButtonClicked = () => {
    setActiveData(null);
    navigate(`/menu/transaksi-penjualan/${pjlID}/details/add`);
  };

  const onRowDoubleClicked = (row: DtPenjualanBarangModel) => {
    setActiveData(row);
    // karena API tidak ada edit detail, jadi tidak ada navigate ke edit
    // kalau nanti backend ditambah edit, bisa arahkan ke route edit di sini
  };

  return (
    <VStack align="start" width="full">
      <HStack
        justify="space-between"
        width="full"
        padding={3}
        bg="white"
        borderRadius={4}
        borderWidth={1}
      >
        <Heading>Detail Transaksi Penjualan #{pjlID}</Heading>
        <HStack justify="end" flex={1}>
          <Button
            bg="cyan.600"
            color="white"
            size="sm"
            onClick={onNewButtonClicked}
          >
            <FiPlus /> Tambah Produk
          </Button>
        </HStack>
      </HStack>

      {/* List DetailTransaksi */}
      <DetailTransaksiList
        ref={listRef}
        onRowDoubleClicked={onRowDoubleClicked}
      />
    </VStack>
  );
}
