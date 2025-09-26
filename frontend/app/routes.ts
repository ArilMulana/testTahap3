import { type RouteConfig, index, prefix, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("menu", "routes/menu/layout.tsx", [
    index("routes/menu/dashboard/index.tsx"),
    route("user", "routes/menu/user/index.tsx"),
    route("gudang", "routes/menu/gudang/index.tsx"),
    route("produk", "routes/menu/produk/index.tsx"),
    route("stok", "routes/menu/stok/index.tsx"),
    route("customer", "routes/menu/customer/index.tsx"),
    ...prefix("hilang-barang", [
      index("routes/menu/hilang-barang/index.tsx"),
      route("create", "routes/menu/hilang-barang/form.tsx", {
        "id": "hilang-barang-form-create"
      }),
      route(":trxID", "routes/menu/hilang-barang/form.tsx", {
        "id": "hilang-barang-form-detail"
      }),
    ]),
    //  ...prefix("transaksi-penjualan", [
    //   index("routes/menu/transaksi-penjualan/index.tsx"), // GET /api/v1/transaksi-penjualan
    //   route("create", "routes/menu/transaksi-penjualan/form.tsx", {
    //     id: "transaksi-penjualan-form-create",
    //   }), // POST /api/v1/transaksi-penjualan
    //   route(":pjlID", "routes/menu/transaksi-penjualan/detail.tsx", {
    //     id: "transaksi-penjualan-detail",
    //   }), // GET /api/v1/transaksi-penjualan/:id
    //   ...prefix(":pjlID/details", [
    //     index("routes/menu/transaksi-penjualan/details/index.tsx"), // GET /api/v1/transaksi-penjualan/:id/details
    //     route("add", "routes/menu/transaksi-penjualan/details/form.tsx", {
    //       id: "transaksi-penjualan-detail-add",
    //     }), // POST /api/v1/transaksi-penjualan/:id/details
    //   ]),
    // ]),

    ...prefix("transaksi-penjualan", [
  index("routes/menu/transaksi-penjualan/index.tsx", {
    id: "transaksi-penjualan-index",
  }), // GET /api/v1/transaksi-penjualan

  route("create", "routes/menu/transaksi-penjualan/form.tsx", {
    id: "transaksi-penjualan-create",
  }), // POST /api/v1/transaksi-penjualan

  route(":pjlID", "routes/menu/transaksi-penjualan/detail.tsx", {
    id: "transaksi-penjualan-detail",
  }), // GET /api/v1/transaksi-penjualan/:pjlID

  route(":pjlID/edit", "routes/menu/transaksi-penjualan/form.tsx", {
    id: "transaksi-penjualan-edit",
  }), // PUT /api/v1/transaksi-penjualan/:pjlID

  ...prefix(":pjlID/details", [
    index("routes/menu/transaksi-penjualan/details/index.tsx", {
      id: "transaksi-penjualan-details-index",
    }), // GET /api/v1/transaksi-penjualan/:pjlID/details

    route("add", "routes/menu/transaksi-penjualan/details/form.tsx", {
      id: "transaksi-penjualan-details-add",
    }), // POST /api/v1/transaksi-penjualan/:pjlID/details

    route(":dpjlID/delete", "routes/menu/transaksi-penjualan/details/delete.tsx", {
      id: "transaksi-penjualan-details-delete",
    }), // DELETE /api/v1/transaksi-penjualan/:pjlID/details/:dpjlID
  ]),
]),
  ])
] satisfies RouteConfig;
