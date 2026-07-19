import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import { join } from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const isVercel = !!process.env.VERCEL
    const dir = isVercel ? '/tmp/uploads/tracks' : join(process.cwd(), 'public', 'uploads', 'tracks')
    const filepath = join(dir, params.filename)

    const fileBuffer = await readFile(filepath)
    const fileStat = await stat(filepath)

    return new NextResponse(fileBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': fileStat.size.toString(),
        'Cache-Control': 'public, max-age=604800',
      },
    })
  } catch (error) {
    console.error('Error serving audio:', error)
    return NextResponse.json(
      { error: 'File not found' },
      { status: 404 }
    )
  }
}