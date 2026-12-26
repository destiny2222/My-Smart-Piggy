import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Smart Piggy — Daily savings, shared streaks';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OpenGraphImage() {
  const icon = await readFile(join(process.cwd(), 'public/icon.svg'), 'base64');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f7f2',
          color: '#14231c',
        }}
      >
        <img src={`data:image/svg+xml;base64,${icon}`} width={220} height={220} alt="" />
        <div style={{ display: 'flex', marginTop: 40, fontSize: 80, letterSpacing: -2 }}>Smart Piggy</div>
        <div style={{ display: 'flex', marginTop: 12, fontSize: 36, color: '#0e6b4a' }}>
          Daily savings, shared streaks
        </div>
      </div>
    ),
    size,
  );
}
