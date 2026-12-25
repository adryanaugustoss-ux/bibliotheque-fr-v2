import { NextRequest, NextResponse } from 'next/server';
import type { Book, CefrLevel } from '@/types/book';

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    categories?: string[];
    description?: string;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

function normalizeCoverUrl(rawUrl?: string): string {
  if (!rawUrl) {
    return 'https://via.placeholder.com/300x400?text=Sem+Capa';
  }
  return rawUrl.replace(/^http:\/\//i, 'https://');
}

function inferCefrLevel(title: string, description: string): CefrLevel {
  const text = `${title} ${description}`.toLowerCase();
  if (text.includes('a1') || text.includes('débutant') || text.includes('grammaire progressive')) {
    return 'A1';
  }
  if (text.includes('a2') || text.includes('élémentaire')) {
    return 'A2';
  }
  if (text.includes('b1') || text.includes('intermédiaire')) {
    return 'B1';
  }
  if (text.includes('b2') || text.includes('avancé')) {
    return 'B2';
  }
  if (text.includes('c1')) {
    return 'C1';
  }
  if (text.includes('c2')) {
    return 'C2';
  }
  return 'B1';
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim();

  if (!q) {
    return NextResponse.json(
      { error: 'Parâmetro "q" é obrigatório.' },
      { status: 400 }
    );
  }

  const params = new URLSearchParams({
    q,
    langRestrict: 'fr',
    maxResults: '12',
    printType: 'books',
  });

  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set('key', apiKey);
  }

  const googleUrl = `https://www.googleapis.com/books/v1/volumes?${params.toString()}`;

  try {
    const response = await fetch(googleUrl, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Falha ao consultar o Google Books.' },
        { status: response.status }
      );
    }

    const data = (await response.json()) as { items?: GoogleBooksVolume[] };
    const items = Array.isArray(data.items) ? data.items : [];

    const books: Book[] = items.map((item) => {
      const info = item.volumeInfo ?? {};
      const title = info.title?.trim() || 'Título indisponível';
      const description = info.description?.trim() || 'Sinopse não disponível no Google Books.';

      return {
        id: item.id,
        title,
        author: info.authors?.length ? info.authors.join(', ') : 'Autor desconhecido',
        cover_url: normalizeCoverUrl(
          info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail
        ),
        cefr_level: inferCefrLevel(title, description),
        category: info.categories?.[0] || 'Francês',
        synopsis: description,
        status: 'available',
      };
    });

    return NextResponse.json({ books });
  } catch {
    return NextResponse.json(
      { error: 'Erro interno ao buscar livros.' },
      { status: 500 }
    );
  }
}
