(function () {
  'use strict';

  const mb = 1024 * 1024;
  const maxFile = 50 * mb;
  const maxTotal = 250 * mb;
  const maxCount = 100;
  const textPreview = 180000;
  const textFormat = /\.(txt|md|markdown|csv|tsv|json|tex|log|xml|html|yaml|yml|bib|ipynb|py|js)$/iu;

  function segment(value) {
    const name = value.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').trim().replace(/\.+$/, '') || '未命名';
    return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name) ? `_${name}` : name;
  }

  function safePath(value) {
    return value.split(/[\\/]/).filter(part => part && part !== '.').map(segment).join('/');
  }

  function mediaType(value) {
    return /^[a-z0-9][a-z0-9.+-]*\/[a-z0-9][a-z0-9.+-]*$/i.test(value) && value.length <= 120 ? value : 'application/octet-stream';
  }

  function metadata(file, key) {
    const path = safePath(file.webkitRelativePath || file.name);
    if (!path || path.length > 650) throw new Error('文件路径过长，请缩短名称后重试。');
    if (file.size > maxFile) throw new Error('单个文件最大 50 MB。');
    return { id: key, path, size: file.size, type: mediaType(file.type) };
  }

  function sizeLabel(size) {
    if (size < 1024) return `${size} B`;
    if (size < mb) return `${(size / 1024).toFixed(size < 10240 ? 1 : 0)} KB`;
    return `${(size / mb).toFixed(1)} MB`;
  }

  function fileName(path) {
    return path.split('/').at(-1);
  }

  async function preview(file, blob) {
    const path = file.path.toLowerCase();
    if (textFormat.test(path)) {
      return { text: await blob.slice(0, textPreview).text(), truncated: blob.size > textPreview };
    }
    if (path.endsWith('.docx')) {
      const contents = fflate.unzipSync(new Uint8Array(await blob.arrayBuffer()), {
        filter: entry => entry.name === 'word/document.xml' && entry.originalSize <= 2 * mb,
      });
      const part = contents['word/document.xml'];
      if (!part) return {};
      const doc = new DOMParser().parseFromString(new TextDecoder().decode(part), 'text/xml');
      const namespace = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
      const paragraphs = Array.from(doc.getElementsByTagNameNS(namespace, 'p'), p =>
        Array.from(p.getElementsByTagNameNS(namespace, 't'), node => node.textContent).join(''));
      const text = paragraphs.filter(Boolean).join('\n\n');
      return { text: text.slice(0, textPreview), truncated: text.length > textPreview };
    }
    if (path.endsWith('.zip')) {
      const entries = [];
      let count = 0;
      fflate.unzipSync(new Uint8Array(await blob.arrayBuffer()), { filter: entry => {
        count++;
        if (entries.length < 250) entries.push({ path: entry.name, size: entry.originalSize });
        return false;
      } });
      return { entries, count };
    }
    const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const signature = new TextDecoder().decode(header);
    if (signature.startsWith('%PDF-')) return { display: 'application/pdf' };
    if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte)) return { display: 'image/png' };
    if (header[0] === 255 && header[1] === 216 && header[2] === 255) return { display: 'image/jpeg' };
    if (signature.startsWith('GIF87a') || signature.startsWith('GIF89a')) return { display: 'image/gif' };
    if (signature.startsWith('RIFF') && String.fromCharCode(...header.slice(8, 12)) === 'WEBP') return { display: 'image/webp' };
    return {};
  }

  async function editableText(path, blob) {
    if (!textFormat.test(path) || blob.size > textPreview) return null;
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await blob.arrayBuffer());
      return text.includes('\0') ? null : text;
    } catch { return null; }
  }

  function encode(blob) {
    return ImageNotes.encode(blob.slice(0, blob.size, 'application/octet-stream'));
  }

  async function decode(value) {
    const prefix = 'data:application/octet-stream;base64,';
    if (typeof value !== 'string' || !value.startsWith(prefix) || value.length - prefix.length > Math.ceil(maxFile / 3) * 4) {
      throw new Error('备份中的文件无效。');
    }
    const binary = atob(value.slice(prefix.length));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    if (bytes.length > maxFile) throw new Error('备份中的文件超过 50 MB。');
    return new Blob([bytes]);
  }

  function zip(entries) {
    return new Promise((resolve, reject) => {
      fflate.zip(entries, { level: 3 }, (error, bytes) => error ? reject(error) : resolve(bytes));
    });
  }

  globalThis.AssetFiles = { maxFile, maxTotal, maxCount, segment, safePath, mediaType, metadata, sizeLabel, fileName, preview, editableText, encode, decode, zip };
})();
