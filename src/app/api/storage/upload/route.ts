import { NextRequest, NextResponse } from 'next/server';
import { cloudStorage } from '@/lib/google-cloud-storage';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const type = formData.get('type') as string || 'general';

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate file path
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${type}/${userId}/${timestamp}.${fileExtension}`;

    // Upload to Google Cloud Storage
    const fileInfo = await cloudStorage.uploadFile(fileName, buffer, {
      metadata: {
        userId,
        type,
        originalName: file.name,
        uploadedAt: new Date().toISOString(),
      },
    });

    // Generate signed URL for access
    const signedUrl = await cloudStorage.getSignedUrl(fileName, 'read', 60 * 24); // 24 hours

    return NextResponse.json({
      success: true,
      fileInfo,
      signedUrl,
      fileName,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed',
      },
      { status: 500 }
    );
  }
}
