import { Scan } from "lucide-react";
export default function Wordmark() {
  return (
    <>
      <span aria-hidden="true">
        <Scan size={32} strokeWidth={1.5} />
      </span>
      Random Frames
    </>
  );
}
