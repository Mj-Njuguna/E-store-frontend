"use client";

import { Toaster } from "react-hot-toast";

const ToastProvider = () => (
  <Toaster
    position="bottom-center"
    toastOptions={{
      style: {
        borderRadius: 0,
        border: "1px solid #000",
        background: "#fff",
        color: "#000",
        fontWeight: 600,
      },
    }}
  />
);

export default ToastProvider;
