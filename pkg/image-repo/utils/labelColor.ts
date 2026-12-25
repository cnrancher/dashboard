import { contrastColor } from '@shell/utils/color';

interface LabelColor {
  color: string;
  textColor: string;
}

export function labelTextColor(background: string | null | undefined, palette: LabelColor[]): string {
  const color = background?.trim().toUpperCase();

  if (!color || !/^#(?:[0-9A-F]{3}|[0-9A-F]{6})$/.test(color)) {
    return 'var(--body-text)';
  }

  return palette.find((item) => item.color === color)?.textColor ?? contrastColor(color, { dark: 'black', light: 'white' });
}
