import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request, { params }) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book) {
    return NextResponse.json({ error: 'Book not found' }, { status: 404 });
  }
  return NextResponse.json(book);
}

export async function PUT(request, { params }) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  const body = await request.json();

  try {
    const book = await prisma.book.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(book);
  } catch (err) {
    if (err.code === 'P2025') {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }
    if (err.code === 'P2002') {
      return NextResponse.json(
        { error: 'A book with this ISBN already exists' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id: idParam } = await params;
  const id = Number(idParam);

  try {
    await prisma.book.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    if (err.code === 'P2025') {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}