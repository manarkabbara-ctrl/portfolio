const isGitHubPages = process.env.GITHUB_ACTIONS === "true";
// تم تصحيح الكلمة إلى /portfolio بدون شحطة في الآخر
const basePath = isGitHubPages ? "/portfolio" : "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath,
  assetPrefix: basePath ? `${basePath}/` : "", // يفضل إضافة الشحطة هنا فقط للـ assetPrefix
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;