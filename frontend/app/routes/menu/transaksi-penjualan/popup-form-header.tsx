import {
  Button,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  useDisclosure,
} from "@chakra-ui/react";
import { FiEdit } from "react-icons/fi";
import { type DtPenjualanBarangModel } from "~/model/transaksi-penjualan";
import DetailTransaksiForm from "./form";

type Props = {
  data?: DtPenjualanBarangModel | null;
  onSuccess?: () => void;
};

export default function PopupFormHeader({ data, onSuccess }: Props) {
  const { isOpen, onOpen, onClose } = useDisclosure();

  return (
    <>
      <Button size="sm" onClick={onOpen}>
        <FiEdit /> {data ? "Edit Produk" : "Tambah Produk"}
      </Button>

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{data ? "Edit Produk" : "Tambah Produk"}</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <DetailTransaksiForm
              data={data}
              onSuccess={() => {
                onSuccess?.();
                onClose();
              }}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </>
  );
}
