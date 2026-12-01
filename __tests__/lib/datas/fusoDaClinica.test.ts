import { afterEach, describe, expect, it } from 'vitest';

import { formatarDataCivil, formatarInstante, hojeNaClinica } from '@/lib/datas/fusoDaClinica';

const TZ_ORIGINAL = process.env.TZ;

afterEach(() => {
  process.env.TZ = TZ_ORIGINAL;
});

describe('fusoDaClinica', () => {
  it('2026-03-18T02:30:00Z em America/Sao_Paulo exibe 17/03', () => {
    expect(formatarInstante('2026-03-18T02:30:00Z', 'America/Sao_Paulo')).toBe('17/03/2026 23:30');
  });

  it.each(['UTC', 'America/Sao_Paulo', 'Asia/Tokyo', 'Pacific/Honolulu'])(
    'data civil 2026-03-18 exibe 18/03 com o aparelho em %s',
    (fusoDoAparelho) => {
      process.env.TZ = fusoDoAparelho;
      expect(formatarDataCivil('2026-03-18')).toBe('18/03/2026');
    },
  );

  it('rejeita data civil fora do formato AAAA-MM-DD', () => {
    expect(() => formatarDataCivil('18/03/2026')).toThrow(/data civil/i);
  });

  it('hoje é o dia no fuso da clínica, não no do aparelho', () => {
    process.env.TZ = 'UTC';
    const agora = new Date('2026-03-18T02:30:00Z');
    expect(hojeNaClinica('America/Sao_Paulo', agora)).toBe('2026-03-17');
    expect(hojeNaClinica('Asia/Tokyo', agora)).toBe('2026-03-18');
  });
});
