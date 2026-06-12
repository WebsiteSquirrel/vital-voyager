import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/app",
  experimental: {
    serverActions: {
      allowedOrigins: [
        "vital-voyager-github.webflow.io",
        "bde109d2-dc8d-4f81-b51b-7b6f8322770c.wf-app-prod.cosmic.webflow.services",
        "www.vital-voyager.com",
        "vital-voyager.com"
      ]
    }
  }
};

export default nextConfig;
// added by create cloudflare to enable calling `getCloudflareContext()` in `next dev`
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();

