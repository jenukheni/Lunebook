import { NextRequest, NextResponse } from "next/server";
import dns from "dns";

// Force IPv4 DNS resolution to prevent slow/failed fetches on Windows systems with broken IPv6 configurations
dns.setDefaultResultOrder("ipv4first");

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");
  if (!query?.trim()) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  try {
    let title = "";
    let author = "";
    let description = "";
    let categories: string[] = [];
    let coverImage = "";
    let pdfUrl = "";
    let publishedDate = "";

    let gbSuccess = false;

    // ── 1. Google Books API for metadata ────────────────────────────────────
    try {
      const gbRes = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=5`,
        { cache: "no-store" }
      );

      if (gbRes.ok) {
        const gbData = await gbRes.json();
        if (gbData.items && gbData.items.length > 0) {
          const item = gbData.items[0];
          const volumeInfo = item.volumeInfo;
          const accessInfo = item.accessInfo;

          title = volumeInfo.title ?? "";
          author = (volumeInfo.authors ?? []).join(", ");
          description = volumeInfo.description ?? "";
          categories = volumeInfo.categories ?? [];
          publishedDate = volumeInfo.publishedDate ?? "";

          if (volumeInfo.imageLinks?.thumbnail) {
            coverImage = volumeInfo.imageLinks.thumbnail
              .replace("http:", "https:")
              .replace("&edge=curl", "")
              .replace("zoom=1", "zoom=3");
          }

          if (accessInfo?.pdf?.downloadLink) {
            pdfUrl = accessInfo.pdf.downloadLink;
          }
          gbSuccess = true;
        }
      } else {
        console.warn(`[book-search] Google Books API returned ${gbRes.status}. Falling back to Open Library.`);
      }
    } catch (gbErr: any) {
      console.warn("[book-search] Google Books API failed:", gbErr.message);
    }

    // ── 2. Open Library Fallback / Aggregation ──────────────────────────────
    // If Google Books failed OR we want to find a PDF link from Open Library/Internet Archive
    if (!gbSuccess || !pdfUrl) {
      try {
        const olRes = await fetch(
          `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&fields=key,title,author_name,cover_i,subject,ia,first_publish_year&limit=5`,
          { cache: "no-store" }
        );

        if (olRes.ok) {
          const olData = await olRes.json();
          const docs = olData.docs ?? [];

          if (docs.length > 0) {
            const firstDoc = docs[0];

            // If we don't have Google Books metadata, populate from Open Library
            if (!gbSuccess) {
              title = firstDoc.title ?? "";
              author = (firstDoc.author_name ?? []).join(", ");
              categories = firstDoc.subject ?? [];
              if (firstDoc.first_publish_year) {
                publishedDate = String(firstDoc.first_publish_year);
              }
              if (firstDoc.cover_i) {
                coverImage = `https://covers.openlibrary.org/b/id/${firstDoc.cover_i}-L.jpg`;
              }
            }

            // Look for Internet Archive ID for PDF url
            if (!pdfUrl) {
              const docWithIA = docs.find(
                (doc: { ia?: string | string[] }) => doc.ia && (Array.isArray(doc.ia) ? doc.ia.length > 0 : true)
              );
              if (docWithIA?.ia) {
                const iaId = Array.isArray(docWithIA.ia) ? docWithIA.ia[0] : docWithIA.ia;
                pdfUrl = `https://archive.org/download/${iaId}/${iaId}.pdf`;
              }
            }
          }
        }
      } catch (olErr: any) {
        console.warn("[book-search] Open Library fallback failed:", olErr.message);
      }
    }

    // If both failed to get basic metadata
    if (!title && !author) {
      return NextResponse.json({ error: "No books found for that query." }, { status: 404 });
    }

    return NextResponse.json({
      title,
      author,
      description,
      categories,
      coverImage,
      pdfUrl,
      publishedDate,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error("[book-search] error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
