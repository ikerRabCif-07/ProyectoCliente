import { defineConfig } from "vite";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: "index.html",
        login: "login.html",
        register: "register.html",
        "add-product": "add-product.html",
        "product-detail": "product-detail.html",
        profile: "profile.html",
      },
    },
  },
});