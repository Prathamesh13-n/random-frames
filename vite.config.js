import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default {
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "animation",
              test: /node_modules.*(gsap|framer-motion|motion-dom|motion-utils)/,
            },
          ],
        },
      },
    },
  },
  plugins: [react(), tailwind()],
};
