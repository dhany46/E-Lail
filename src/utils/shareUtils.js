/**
 * Share Utilities — Capture DOM to image & share via Web Share API
 */
import html2canvas from 'html2canvas';

/**
 * Capture a DOM element as a PNG blob
 * @param {HTMLElement} element - The DOM element to capture
 * @param {Object} options - html2canvas options
 * @returns {Promise<Blob>}
 */
export const captureElementAsBlob = async (element, options = {}) => {
    const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true, // Allow cross-origin images
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        ...options
    });

    return new Promise((resolve) => {
        canvas.toBlob(resolve, 'image/png', 1.0);
    });
};

/**
 * Convert blob to a persistent data URL (won't get revoked)
 * @param {Blob} blob
 * @returns {Promise<string>}
 */
export const blobToDataUrl = (blob) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
};

/**
 * Share image via Web Share API
 * @param {Blob} blob - Image blob
 * @param {string} filename - Filename
 * @param {string} shareText - Text for share
 * @returns {Promise<{success: boolean, method: string}>}
 */
export const shareImageNative = async (blob, filename = 'e-lail-share.png', shareText = '') => {
    const file = new File([blob], filename, { type: 'image/png' });

    if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
            await navigator.share({
                files: [file],
                title: 'E-Lail — Peringkat Ibadah',
                text: shareText
            });
            return { success: true, method: 'share' };
        } catch (err) {
            if (err.name === 'AbortError') {
                return { success: false, method: 'cancelled' };
            }
        }
    }
    return { success: false, method: 'unsupported' };
};

/**
 * Download a blob as a file (with delayed revoke so it doesn't disappear)
 * @param {Blob} blob
 * @param {string} filename
 */
export const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // Delay revoke to ensure download completes
    setTimeout(() => URL.revokeObjectURL(url), 30000);
};

/**
 * Capture element and return blob + data URL for preview modal
 * @param {React.RefObject} ref - React ref to the card element
 * @returns {Promise<{blob: Blob, dataUrl: string}>}
 */
export const captureElement = async (ref) => {
    if (!ref?.current) {
        throw new Error('Element ref is not available');
    }

    const blob = await captureElementAsBlob(ref.current);
    const dataUrl = await blobToDataUrl(blob);
    return { blob, dataUrl };
};
