const drawWrappedText = (context, value, x, y, maxWidth, lineHeight, maxLines = 3) => {
  const words = String(value || '').split(/\s+/);
  let line = '';
  let lineCount = 0;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      context.fillText(line, x, y + lineCount * lineHeight);
      lineCount += 1;
      line = word;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = candidate;
    }
  }
  if (line && lineCount < maxLines) context.fillText(line, x, y + lineCount * lineHeight);
};

const loadImage = (src) => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

export async function downloadTicketCard(ticket) {
  await document.fonts?.ready;

  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 900;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Ticket image could not be created.');

  context.fillStyle = '#171918';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.beginPath();
  context.roundRect(40, 40, 1320, 820, 42);
  context.fillStyle = '#242725';
  context.fill();
  context.lineWidth = 3;
  context.strokeStyle = '#33453a';
  context.stroke();

  context.fillStyle = '#5be07c';
  context.font = '600 26px Rubik, Arial, sans-serif';
  context.fillText('MUMBAI GET TOGETHER  ·  BOOKING CONFIRMED', 96, 112);

  context.fillStyle = '#f5f7f5';
  context.font = '600 52px Rubik, Arial, sans-serif';
  drawWrappedText(context, ticket.event?.title || 'Event ticket', 96, 202, 790, 62, 2);

  const left = 96;
  const valueX = 300;
  let y = 350;
  const details = [
    ['DATE', ticket.event?.date ? new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(ticket.event.date)) : 'To be announced'],
    ['TIME', ticket.event?.time || 'To be announced'],
    ['VENUE', ticket.event?.venue || 'To be announced'],
    ['LOCATION', ticket.event?.location || ticket.event?.venue || 'To be announced'],
    ['NAME', ticket.profile?.name || ''],
    ['EMAIL', ticket.profile?.email || ''],
  ];

  for (const [label, value] of details) {
    context.fillStyle = '#8f9b92';
    context.font = '600 18px Rubik, Arial, sans-serif';
    context.fillText(label, left, y);
    context.fillStyle = '#f0f3f0';
    context.font = '400 25px Rubik, Arial, sans-serif';
    drawWrappedText(context, value, valueX, y, 590, 31, 2);
    y += label === 'EMAIL' || label === 'LOCATION' ? 76 : 66;
  }

  const qr = await loadImage(ticket.qrDataUrl);
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.roundRect(990, 230, 300, 300, 24);
  context.fill();
  context.drawImage(qr, 1012, 252, 256, 256);

  context.fillStyle = '#a6b1a9';
  context.font = '500 19px Rubik, Arial, sans-serif';
  context.textAlign = 'center';
  context.fillText('SCAN FOR BOOKING ID', 1140, 566);
  context.fillStyle = '#e8eee9';
  context.font = '500 17px Rubik, Arial, sans-serif';
  drawWrappedText(context, ticket.bookingId, 990, 610, 300, 24, 3);
  context.textAlign = 'left';

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Ticket image could not be downloaded.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mgt-ticket-${ticket.bookingId}.png`;
  link.click();
  URL.revokeObjectURL(url);
}
