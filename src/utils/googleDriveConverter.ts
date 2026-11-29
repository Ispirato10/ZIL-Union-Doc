import { getAccessToken } from './googleAuth';
import { convertDocxToPdf as clientConvertDocxToPdf } from './pdfHelper';

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Converts a .doc or .docx file to PDF using Google Drive API cloud conversion (100% Microsoft Word fidelity).
 * When connected to Google Drive, strictly uses Google Drive cloud conversion. Falls back to local engine only if not connected.
 */
export async function convertDocxToPdfWithDrive(
  file: File,
  arrayBuffer: ArrayBuffer,
  onProgress?: (percent: number, stage: string) => void
): Promise<{ pdfArrayBuffer: ArrayBuffer; pageCount: number; firstPageThumbnail: string; usedDrive: boolean }> {
  const token = await getAccessToken();

  if (!token) {
    onProgress?.(30, 'Google Drive não conectado. Usando conversão local...');
    const fallback = await clientConvertDocxToPdf(arrayBuffer, file.name, onProgress);
    return { ...fallback, usedDrive: false };
  }

  try {
    onProgress?.(15, `Preparando ${file.name} para envio seguro ao Google Drive...`);

    const boundary = 'zilyun_drive_boundary_' + Date.now();
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const metadata = {
      name: `temp_convert_${Date.now()}_${file.name}`,
      mimeType: 'application/vnd.google-apps.document',
    };

    const base64Data = arrayBufferToBase64(arrayBuffer);

    const multipartBody =
      delimiter +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(metadata) +
      delimiter +
      `Content-Type: ${file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}\r\n` +
      'Content-Transfer-Encoding: base64\r\n\r\n' +
      base64Data +
      closeDelimiter;

    onProgress?.(35, 'Enviando para o motor de fidelidade do Google Drive...');

    const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      if (uploadRes.status === 401 || uploadRes.status === 403) {
        throw new Error('Sessão do Google Drive expirada ou sem permissão. Por favor, reconecte.');
      }
      throw new Error(`Google Drive upload failed (${uploadRes.status}): ${errText}`);
    }

    const uploadData = await uploadRes.json();
    const fileId = uploadData.id;

    if (!fileId) {
      throw new Error('Google Drive file ID not received');
    }

    onProgress?.(62, 'Convertendo margens, cabeçalhos e fontes em PDF na nuvem...');

    // Step 2: Export the Google Doc as PDF
    const exportRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=application/pdf`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!exportRes.ok) {
      const exportErr = await exportRes.text();
      await deleteDriveFile(fileId, token).catch(() => {});
      throw new Error(`Google Drive export failed (${exportRes.status}): ${exportErr}`);
    }

    const pdfBlob = await exportRes.blob();
    const pdfArrayBuffer = await pdfBlob.arrayBuffer();

    onProgress?.(82, 'Limpando arquivo temporário do Drive (files.delete)...');

    // Step 3: Clean up (delete temporary file from Google Drive)
    await deleteDriveFile(fileId, token).catch((err) => console.warn('Cleanup warning:', err));

    onProgress?.(92, 'Extraindo miniatura da primeira página...');

    const { parsePdfFile } = await import('./pdfHelper');
    const parsed = await parsePdfFile(pdfArrayBuffer);

    onProgress?.(100, 'Conversão concluída via Google Drive com fidelidade máxima!');

    return {
      pdfArrayBuffer,
      pageCount: parsed.pageCount || 1,
      firstPageThumbnail: parsed.firstPageThumbnail,
      usedDrive: true,
    };
  } catch (err: any) {
    console.error('Google Drive cloud conversion error:', err);
    throw err; // Propagate error so user sees exact cause on Vercel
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
