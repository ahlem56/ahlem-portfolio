import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    devIndicators: false,
    async redirects() { return [{ source: "/tr", destination: "/fr", permanent: true }, { source: "/ahlem/CV_Ahlem_Bouchahoua_EN.pdf", destination: "/ahlem/Ahlem_Bouchahoua_CV_EN.pdf", permanent: true }]; },
    images: {
        formats: ["image/avif", "image/webp"],
    },
};

export default nextConfig;

