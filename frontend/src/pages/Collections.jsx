import { Link } from "react-router-dom";
import { useJournal } from "../context/Journal";
import { Pic } from "../components/gallery/Photo";
import { Heading } from "./Home";
export default function Collections({ preview }) {
  const { collections, visible } = useJournal();
  return (
    <section>
      <Heading to={preview && "/collections"} label="View all">
        {preview ? "Featured Collections" : "Collections"}
      </Heading>
      {!collections.length && (
        <Link to="/studio/collections">Create your first collection</Link>
      )}
      <div className="albums">
        {collections.slice(0, preview ? 3 : undefined).map((c) => {
          const list = visible.filter((p) => p.album === c.id);
          return (
            <Link className="album" key={c.id} to={"/collections/" + c.id}>
              {list.length > 0 && (
                <Pic
                  p={list.find((p) => p.id === c.cover_photo_id) || list[0]}
                />
              )}
              <div>
                <small>{list.length} frames</small>
                <h3>{c.name}</h3>
                {!preview && c.description}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
