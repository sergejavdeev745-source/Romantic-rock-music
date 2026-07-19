import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { db } from '@/lib/db'
import { Track } from '@prisma/client'

export async function GET() {
  try {
    const tracks = await db.track.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(tracks)
  } catch (error) {
    console.error('Error fetching tracks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tracks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const title = formData.get('title') as string
    const file = formData.get('file') as File

    if (!title || !file) {
      return NextResponse.json(
        { error: 'Title and file are required' },
        { status: 400 }
      )
    }

    // Create unique filename
    const timestamp = Date.now()
    const filename = `${timestamp}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Save file
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'tracks')
    const filepath = join(uploadDir, filename)
    await writeFile(filepath, buffer)

    // Get audio duration (using file size as fallback)
    const fileSize = file.size / (1024 * 1024) // in MB

    // Save to database
    const track = await db.track.create({
      data: {
        title,
        filename,
        duration: 0, // Will be updated by client
        fileSize
      }
    })

    return NextResponse.json(track)
  } catch (error) {
    console.error('Error uploading track:', error)
    return NextResponse.json(
      { error: 'Failed to upload track' },
      { status: 500 }
    )
  }
}