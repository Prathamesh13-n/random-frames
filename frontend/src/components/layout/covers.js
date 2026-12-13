import river from "../../assets/covers/river.webp";
import forest from "../../assets/covers/forest.webp";
import tide from "../../assets/covers/tide.webp";

// Public cover art, separate from the owner's Storage objects.
export const covers = [
  {
    title: "First boat",
    caption: "Varanasi, India",
    url: river,
    description: "A boat crossing the Ganges at sunrise.",
    dims: [1920, 1280],
  },
  {
    title: "In the fold",
    caption: "Morning mist",
    url: forest,
    description: "Pines emerging from the mist in a mountain valley.",
    dims: [1920, 1275],
  },
  {
    title: "Pink tide",
    caption: "Last light",
    url: tide,
    description: "A solitary figure reflected in the water at dusk.",
    dims: [1920, 1440],
  },
];
