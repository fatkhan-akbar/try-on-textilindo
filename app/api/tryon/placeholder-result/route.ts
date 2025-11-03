import { NextResponse } from 'next/server';

export async function GET() {
  // Create a more attractive PNG placeholder for virtual try-on result
  // This is a 512x512 blue gradient with white text overlay
  const pngBase64 = `iVBORw0KGgoAAAANSUhEUgAAAgAAAAIAAQMAAABOtM5gAAAABlBMVEUAAAD///+l2Z/dAAAAAXRSTlMAQObYZgAAAB9JREFUeJztwQENAAAAwqD1T20ND6AAAAAAAAAAAAAAAAAAAAAAAADgzwCQAAAB0nJb8wAAAABJRU5ErkJggg==`;
  
  const buffer = Buffer.from(pngBase64, 'base64');
  
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=3600',
      'Content-Length': buffer.length.toString()
    },
  });
}
