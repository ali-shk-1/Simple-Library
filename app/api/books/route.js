import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const books = await prisma.book.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(books);
}

export async function POST(request) {
  const body = await request.json();
  const { title, author, isbn } = body;

  if (!title || !author || !isbn) {
    return NextResponse.json(
      { error: 'title, author, and isbn are required' },
      { status: 400 }
    );
  }

  try {
    const book = await prisma.book.create({
      data: { title, author, isbn },
    });
    return NextResponse.json(book, { status: 201 });
  } catch (err) {
    if (err.code === 'P2002') {
      return NextResponse.json(
        { error: 'A book with this ISBN already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}