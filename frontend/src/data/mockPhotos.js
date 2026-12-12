import beyond from "./beyond.json";
import dims from "../dims.json";
const samples = [
  [0,"First boat",2,"Two people drift through the reflection of the rising sun.","river, sunrise, boat, Varanasi"],
  [1,"Rain check",1,"Shop signs spill blue and amber light across the wet street.","rain, night, street"],
  [2,"Before the mist lifts",0,"A red dirt path winds between rows of tea.","plantation, hills, fog"],
  [3,"The leaning palm",3,"One palm reaches almost halfway across the bay.","sunset, palms, coast"],
  [4,"In the fold",0,"Two dark firs stand out against the fog in the valley.","pine, forest, mist"],
  [5,"Shade to shade",1,"A narrow lane seen from under a dark awning.","buildings, alley, street"],
  [6,"Window seat",2,"The fields slipped past in a strip of gold.","train, window, fields"],
  [7,"Last hour in the stacks",5,"Sunlight reaches the top shelf before the library closes.","library, books, campus"],
  [8,"Under the moon",3,"A lone figure between the crescent moon and its reflection.","dusk, beach, silhouette"],
  [9,"A table by the glass",4,"Afternoon light falls across a busy cafe.","cafe, coffee, sunlight"],
  [10,"Salt in the air",0,"A wave breaks over the black rocks.","ocean, spray, coast"],
  [11,"One more minute",5,"We stayed on the ridge until the sun disappeared behind us.","friends, silhouette, sunset"],
  [12,"On the sill",4,"Leaves and soft window light around a little still life.","window, plants, still life"],
  [13,"The long way to class",5,"A line of brick arches under a bright blue sky.","campus, architecture, trees"],
  [14,"Blue fare",1,"A taxi rolls through the rain under blue signs.","taxi, city, night"],
  [15,"The bend",2,"The tracks curve into the trees behind the train.","railway, journey, forest"],
  [17,"Low ceiling",0,"The mountain disappears into a pale bank of cloud.","fog, mountains, trees"],
  [18,"Packed light",6,"An old camera and paper keepsakes beside a suitcase.","camera, travel, vintage"],
  [19,"Pink tide",3,"A walk on wet sand under streaks of pink cloud.","shore, sunset, reflection"]
].map(([asset, title, album, description, tags], i) => ({
  asset,
  title,
  album,
  description,
  tags,
  id: 128 - i,
  date: new Date(Date.UTC(2026, 10, 23 - i * 9)).toISOString().slice(0, 10),
  camera: i % 2 ? "iPhone 15" : "Sony α6400",
  location: asset === 0 ? "Varanasi, India" : "",
  favorite: i % 4 === 0,
  featured: i < 5,
  visibility: "Public",
  dims: dims[asset],
}));

const personal = beyond.map((photo, i) => ({
  ...photo,
  id: 138 - i,
  album: 7,
  date: "2026-12-11",
  camera: "",
  location: "",
  favorite: false,
  featured: false,
  visibility: "Public",
}));

export default [...personal, ...samples];
