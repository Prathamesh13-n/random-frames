const albums = Object.entries({
  Nature: "Still water, high places and the space in between.",
  Streets: "Walking until the light changes.",
  Travel: "Notes from the passenger seat.",
  Sunsets: "The last few minutes of daylight.",
  "Everyday Moments": "Small rituals worth keeping.",
  "College Memories": "People and places from the years on campus.",
  Random: "Things that caught my eye along the way.",
}).map(([name, description], id) => ({ id, name, description }));

export default [
  { id: 7, name: "Beyond the Code", description: "Late nights at the keyboard, walks outside and the moments in between." },
  ...albums,
];
