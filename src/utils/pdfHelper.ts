import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import * as docx from 'docx-preview';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Configure PDF.js worker using modern Vite asset URL import
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.mjs',
      import.meta.url
    ).toString();
  } catch (e) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || '3.11.174'}/pdf.worker.min.js`;
  }
}

/**
 * Parses a PDF file, returns page count and generates first page thumbnail data URL.
 */
export async function parsePdfFile(arrayBuffer: ArrayBuffer): Promise<{ pageCount: number; firstPageThumbnail: string }> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) });
  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;
  let firstPageThumbnail = '';

  if (pageCount > 0) {
    const page = await pdfDoc.getPage(1);
    const viewport = page.getViewport({ scale: 0.5 });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    if (context) {
      await page.render({ canvasContext: context, viewport, canvas } as any).promise;
      firstPageThumbnail = canvas.toDataURL('image/jpeg', 0.85);
    }
  }

  return { pageCount, firstPageThumbnail };
}

/**
 * Renders a single high-res page for preview modal
 */
export async function renderHighResPage(arrayBuffer: ArrayBuffer, pageIndex: number): Promise<string> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer.slice(0)) });
  const pdfDoc = await loadingTask.promise;
  const page = await pdfDoc.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale: 1.5 });

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.height = viewport.height;
  canvas.width = viewport.width;

  if (context) {
    await page.render({ canvasContext: context, viewport, canvas } as any).promise;
    return canvas.toDataURL('image/png', 0.9);
  }
  return '';
}

/**
 * Converts a .doc or .docx file ArrayBuffer into a high-fidelity PDF ArrayBuffer using docx-preview + html2canvas + jsPDF ensuring headers, footers, margins, and structures are fully detected and preserved without production bundle issues.
 */
export async function convertDocxToPdf(
  arrayBuffer: ArrayBuffer,
  fileName: string,
  onProgress?: (percent: number, stage: string) => void
): Promise<{ pdfArrayBuffer: ArrayBuffer; pageCount: number; firstPageThumbnail: string }> {
  onProgress?.(12, `Analisando estrutura de ${fileName}...`);

  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.background = '#ffffff';
  container.style.width = '794px'; // A4 width at 96 DPI

  // Inject CSS rules to ensure headers, footers, and margins render with natural flow and prevent misconfiguration
  const styleEl = document.createElement('style');
  styleEl.innerHTML = `
    .docx-wrapper { padding: 0 !important; background: #ffffff !important; box-shadow: none !important; }
    .docx { padding: 50px !important; box-sizing: border-box !important; }
    header, footer, .docx-header, .docx-footer {
      position: relative !important;
      display: block !important;
      visibility: visible !important;
      opacity: 1 !important;
      margin: 10px 0 !important;
      color: #374151 !important;
      font-size: 12px !important;
      page-break-inside: avoid;
    }
    table { page-break-inside: avoid; }
    img { max-width: 100%; height: auto; page-break-inside: avoid; }
  `;
  container.appendChild(styleEl);
  document.body.appendChild(container);

  try {
    onProgress?.(28, 'Renderizando elementos e formatação Word...');
    await docx.renderAsync(arrayBuffer, container, undefined, {
      inWrapper: true,
      ignoreWidth: false,
      ignoreHeight: false,
      ignoreFonts: false,
      breakPages: true,
      renderChanges: false,
      experimental: true,
      renderHeaders: true,
      renderFooters: true,
      renderFootnotes: true,
      renderEndnotes: true,
      useBase64URL: true,
    });

    onProgress?.(48, 'Estabilizando layout e imagens...');
    await new Promise((resolve) => setTimeout(resolve, 600));

    const targetElement = container.querySelector('.docx-wrapper') || container;

    onProgress?.(64, 'Gerando miniatura da primeira página...');
    const thumbCanvas = await html2canvas(targetElement as HTMLElement, {
      scale: 1,
      useCORS: true,
      logging: false,
      windowWidth: 794,
      onclone: (clonedDoc) => {
        const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
        styles.forEach((s) => s.remove());
        const allElements = clonedDoc.querySelectorAll('*');
        allElements.forEach((el) => {
          const styleAttr = el.getAttribute('style');
          if (styleAttr && styleAttr.includes('oklch')) {
            el.setAttribute('style', styleAttr.replace(/oklch\([^)]+\)/g, '#333333'));
          }
        });
      },
    });
    const firstPageThumbnail = thumbCanvas.toDataURL('image/jpeg', 0.85);

    onProgress?.(80, 'Compilando páginas em PDF de alta fidelidade...');
    const mainCanvas = await html2canvas(targetElement as HTMLElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: 794,
      onclone: (clonedDoc) => {
        const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
        styles.forEach((s) => s.remove());
        const allElements = clonedDoc.querySelectorAll('*');
        allElements.forEach((el) => {
          const styleAttr = el.getAttribute('style');
          if (styleAttr && styleAttr.includes('oklch')) {
            el.setAttribute('style', styleAttr.replace(/oklch\([^)]+\)/g, '#333333'));
          }
        });
      },
    });

    const imgData = mainCanvas.toDataURL('image/jpeg', 0.95);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfPageHeight = pdf.internal.pageSize.getHeight();
    const imgHeight = (mainCanvas.height * pdfWidth) / mainCanvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
    heightLeft -= pdfPageHeight;

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfPageHeight;
    }

    const pdfBlob = pdf.output('blob');
    const pdfArrayBuffer = await pdfBlob.arrayBuffer();

    onProgress?.(94, 'Contando páginas e finalizando PDF...');
    const parsed = await parsePdfFile(pdfArrayBuffer);
    onProgress?.(100, 'Conversão concluída!');

    return {
      pdfArrayBuffer,
      pageCount: parsed.pageCount || 1,
      firstPageThumbnail,
    };
  } finally {
    if (container.parentNode) {
      document.body.removeChild(container);
    }
  }
}
