(function () {
  'use strict';

  const maxBytes = 10 * 1024 * 1024;
  const formats = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

  async function read(file) {
    if (file.size > maxBytes) throw new Error('单张图片最大 10 MB。');
    const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
    let type;
    if ([137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => bytes[index] === byte)) type = formats[0];
    else if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) type = formats[1];
    else if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') type = formats[2];
    else if (['GIF87a', 'GIF89a'].includes(ascii(0, 6))) type = formats[3];
    if (!type) throw new Error('请选择 PNG、JPEG、WebP 或 GIF 图片。');
    return file.slice(0, file.size, type);
  }

  async function openFile(file) {
    const blob = await read(file);
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return blob;
    } catch {
      throw new Error('图片无法读取，请重新截图或更换文件。');
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function encode(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function decode(value) {
    const prefix = typeof value === 'string' && /^data:(image\/(?:png|jpeg|webp|gif));base64,/.exec(value);
    if (!prefix || value.length - prefix[0].length > Math.ceil(maxBytes / 3) * 4) throw new Error('备份中有无法读取的图片。');
    const binary = atob(value.slice(prefix[0].length));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
    return read(new Blob([bytes]));
  }

  globalThis.ImageNotes = { accept: formats.join(','), maxBytes, openFile, encode, decode };
})();
