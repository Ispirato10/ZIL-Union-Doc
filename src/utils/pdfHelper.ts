import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument } from 'pdf-lib';
import * as docx from 'docx-preview';
import html2canvas from 'html2canvas';
import html2pdf from 'html2pdf.js';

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
 * Converts a .doc or .docx file ArrayBuffer into a high-fidelity PDF ArrayBuffer using docx-preview + html2pdf.js ensuring headers, footers, margins, and structures are fully detected and preserved.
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
    // Render docx with pristine formatting, headers, footers, margins, and page breaks via docx-preview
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
    // Wait for full layout and paint stabilization
    await new Promise((resolve) => setTimeout(resolve, 600));

    const targetElement = container.querySelector('.docx-wrapper') || container;

    onProgress?.(64, 'Gerando miniatura da primeira página...');
    // Generate thumbnail for document card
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

    onProgress?.(82, 'Compilando páginas A4 em PDF...');
    // Use html2pdf.js for professional native A4 pagination, margins, headers/footers, and styling
    const opt = {
      margin: 10, // 10mm professional margin
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        logging: false,
        letterRendering: true,
        windowWidth: 794,
        onclone: (clonedDoc: Document) => {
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
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] },
    };

    const pdfBlob = await (html2pdf() as any).from(targetElement).set(opt).outputPdf('blob');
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
