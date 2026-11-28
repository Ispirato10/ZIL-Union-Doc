import { getAccessToken } from './googleAuth';
import { convertDocxToPdf as clientConvertDocxToPdf } from './pdfHelper';

/**
 * Converts a .doc or .docx file to PDF using Google Drive API cloud conversion (100% Microsoft Word fidelity).
 * Falls back to client-side conversion if not authenticated or if API fails.
 */
export async function convertDocxToPdfWithDrive(
  file: File,
  arrayBuffer: ArrayBuffer,
  onProgress?: (percent: number, stage: string) => void
): Promise<{ pdfArrayBuffer: ArrayBuffer; pageCount: number; firstPageThumbnail: string; usedDrive: boolean }> {
  const token = await getAccessToken();

  if (!token) {
    // Fallback to client-side conversion
    const fallback = await clientConvertDocxToPdf(arrayBuffer, file.name, onProgress);
    return { ...fallback, usedDrive: false };
  }

  try {
    onProgress?.(15, `Preparando ${file.name} para envio seguro ao Google Drive...`);

    // Step 1: Upload file as Google Docs format to Google Drive
    const metadata = {
      name: `temp_convert_${Date.now()}_${file.name}`,
      mimeType: 'application/vnd.google-apps.document',
    };

    const form = new FormData();
    form.append(
      'metadata',
      new Blob([JSON.stringify(metadata)], { type: 'application/json' })
    );
    form.append('file', file);

    onProgress?.(35, 'Enviando para o motor de fidelidade do Google Drive...');

    const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: form,
    });

    if (!uploadRes.ok) {
      throw new Error('Failed to upload file to Google Drive for conversion');
    }

    const uploadData = await uploadRes.json();
    const fileId = uploadData.id;

    if (!fileId) {
      throw new Error('Google Drive file ID not received');
    }

    onProgress?.(62, 'Convertendo margens, cabeçalhos e fontes em PDF...');

    // Step 2: Export the Google Doc as PDF
    const exportRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=application/pdf`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!exportRes.ok) {
      // Clean up before throwing
      await deleteDriveFile(fileId, token).catch(() => {});
      throw new Error('Failed to export Google Doc as PDF');
    }

    const pdfBlob = await exportRes.blob();
    const pdfArrayBuffer = await pdfBlob.arrayBuffer();

    onProgress?.(82, 'Limpando arquivo temporário do Drive (files.delete)...');

    // Step 3: Clean up (delete temporary file from Google Drive)
    await deleteDriveFile(fileId, token).catch((err) => console.warn('Cleanup warning:', err));

    onProgress?.(92, 'Extraindo miniatura da primeira página...');

    // Parse PDF to get page count and thumbnail
    const { parsePdfFile } = await import('./pdfHelper');
    const parsed = await parsePdfFile(pdfArrayBuffer);

    onProgress?.(100, 'Conversão concluída com fidelidade máxima!');

    return {
      pdfArrayBuffer,
      pageCount: parsed.pageCount || 1,
      firstPageThumbnail: parsed.firstPageThumbnail,
      usedDrive: true,
    };
  } catch (err) {
    console.warn('Google Drive conversion failed, falling back to local engine:', err);
    onProgress?.(20, 'Alternando para conversão local automática...');
    const fallback = await clientConvertDocxToPdf(arrayBuffer, file.name, onProgress);
    return { ...fallback, usedDrive: false };
  }
}

async function deleteDriveFile(fileId: string, token: string) {
  await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
