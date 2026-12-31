// Public identifier only, never a password, personal record, or authentication token.
function identityQR(id) {
  if (!/^(?:[12]\d{15}|(?:NID|ORG)-[A-Z0-9-]{1,55})$/.test(id)) return '';
  const qr = new QRCode(-1, 0); // medium error correction; automatic symbol size
  qr.addData(id);
  qr.make();
  const size = qr.getModuleCount(), quiet = 4, span = size + 2*quiet;
  let path = '';
  for (let y=0; y<size; y++) for (let x=0; x<size; x++)
    if (qr.isDark(y,x)) path += 'M'+(x+quiet)+' '+(y+quiet)+'h1v1h-1z';
  return '<svg class="identity-qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+span+' '+span+'" shape-rendering="crispEdges" role="img" aria-label="QR code containing the unique identity number"><rect width="'+span+'" height="'+span+'" fill="#fff"/><path d="'+path+'" fill="#000"/></svg>';
}
