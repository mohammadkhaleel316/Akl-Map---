'use client';
import type { ReactFlowInstance } from '@xyflow/react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';


export const exportAsImage = (reactFlowInstance: ReactFlowInstance | null) => {
  if (!reactFlowInstance) {
    return;
  }

  const viewport = document.querySelector('.react-flow__viewport') as HTMLElement;
  if (!viewport) {
    return;
  }

  toPng(viewport, { cacheBust: true, pixelRatio: 2 })
    .then((dataUrl) => {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'akl-map.png';
      a.click();
    })
    .catch((err) => {
      console.error('Failed to export as image', err);
    });
};

export const exportAsPdf = (reactFlowInstance: ReactFlowInstance | null) => {
  if (!reactFlowInstance) {
    return;
  }

  const viewport = document.querySelector('.react-flow__viewport') as HTMLElement;
   if (!viewport) {
    return;
  }

  toPng(viewport, { cacheBust: true, pixelRatio: 2 })
    .then((dataUrl) => {
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [viewport.offsetWidth, viewport.offsetHeight]
      });
      pdf.addImage(dataUrl, 'PNG', 0, 0, viewport.offsetWidth, viewport.offsetHeight);
      pdf.save('akl-map.pdf');
    })
    .catch((err) => {
      console.error('Failed to export as PDF', err);
    });
};
