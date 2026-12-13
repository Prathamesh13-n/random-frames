import localPreviewAlbum from "./dev/localPreviewAlbum.js";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default {
  publicDir: "static",
  server: {
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/raw/**",
        "**/public/**",
        "**/src/data/**",
      ],
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "supabase", test: /node_modules.*@supabase/ },
            {
              name: "animation",
              test: /node_modules.*(gsap|framer-motion|motion-dom|motion-utils)/,
            },
          ],
        },
      },
    },
  },
  plugins: [react(), tailwind(), localPreviewAlbum()],
};
