import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      // Nếu sau này bạn dùng ảnh từ Supabase hay Cloudinary, hãy thêm vào đây:
      // {
      //   protocol: 'https',
      //   hostname: '**.supabase.co',
      //   port: '',
      //   pathname: '/**',
      // },
    ],
  },
};

export default nextConfig;
