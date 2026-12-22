import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "Page not found | Emmanuel Oso" };

export default function NotFound() {
  return (
    <main className="page missing">
      <div className="cover">
        <div className="intro">
          <h1>Page not found</h1>
          <p>This link doesn’t lead to a page in Emmanuel Oso’s portfolio.</p>
          <Link className="action" href="/"><ArrowLeft /> Back to my desk</Link>
        </div>
        <div className="illustration">
          <Image src="/desk.webp" width={1402} height={1122} priority unoptimized alt="" />
        </div>
      </div>
    </main>
  );
}
