import localFont from "next/font/local";

export const aspekta = localFont({
  src: [
    { path: "../../public/fonts/Aspekta-300.woff2", weight: "300" },
    { path: "../../public/fonts/Aspekta-400.woff2", weight: "400" },
    { path: "../../public/fonts/Aspekta-500.woff2", weight: "500" },
    { path: "../../public/fonts/Aspekta-600.woff2", weight: "600" },
    { path: "../../public/fonts/Aspekta-700.woff2", weight: "700" },
  ],
  variable: "--font-aspekta",
  display: "swap",
});
