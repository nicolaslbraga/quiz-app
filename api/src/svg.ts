export const MAX_SVG_LENGTH = 20_000;
const MAX_DEPTH = 20;

const NUMBER = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?';
const LENGTH = new RegExp(`^${NUMBER}(?:px|%)?$`);

const TAGS = new Set([
  'svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon',
  'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask',
]);
/** Do not change the drawing, so they are left out with everything inside. */
const IGNORED_TAGS = new Set(['title', 'desc', 'metadata']);

const LENGTH_ATTRIBUTES = new Set([
  'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'width', 'height', 'offset',
  'opacity', 'fill-opacity', 'stroke-opacity', 'stop-opacity', 'stroke-width', 'stroke-miterlimit', 'stroke-dashoffset',
]);
const COLOR_ATTRIBUTES = new Set(['fill', 'stroke', 'stop-color']);
const REFERENCE_ATTRIBUTES = new Set(['clip-path', 'mask']);
const KEYWORD_ATTRIBUTES = new Set([
  'fill-rule', 'clip-rule', 'stroke-linecap', 'stroke-linejoin', 'gradientUnits', 'spreadMethod',
  'clipPathUnits', 'maskUnits', 'maskContentUnits',
]);

const REFERENCE = /^url\(#[\w-]+\)$/;
const COLOR = /^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]+|(?:rgb|hsl)a?\([\d\s.,%]+\))$/;
const TRANSFORM = /^(?:matrix|translate|scale|rotate|skewX|skewY)\([\d\s.,eE+-]+\)$/;

const readNumbers = (text: string) => {
  const number = new RegExp(NUMBER, 'g');
  const separators = text.replace(number, '');
  return /^[\s,]*$/.test(separators) ? (text.match(number) ?? []) : null;
};

const PATH_ARGUMENTS: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Phones can close the app when a path is broken, so every command must have all its numbers. */
function isValidPath(path: string) {
  const number = new RegExp(NUMBER, 'y');
  const separator = /[\s,]*/y;
  const flag = /[01]/y;
  let position = 0;
  const read = (pattern: RegExp) => {
    pattern.lastIndex = position;
    const match = pattern.exec(path);
    if (match) {
      position = pattern.lastIndex;
    }
    return match !== null;
  };

  read(separator);
  if (!/[Mm]/.test(path[position] ?? '')) {
    return false;
  }
  while (position < path.length) {
    const command = path[position].toUpperCase();
    const count = PATH_ARGUMENTS[command];
    if (count === undefined) {
      return false;
    }
    position += 1;
    read(separator);

    let sets = 0;
    while (count > 0 && position < path.length && !/[a-zA-Z]/.test(path[position])) {
      for (let index = 0; index < count; index += 1) {
        // The two flags of an arc can come glued to the next number.
        if (!read(command === 'A' && (index === 3 || index === 4) ? flag : number)) {
          return false;
        }
        read(separator);
      }
      sets += 1;
    }
    if (count > 0 && sets === 0) {
      return false;
    }
  }
  return true;
}

function isSafeAttribute(name: string, value: string) {
  if (LENGTH_ATTRIBUTES.has(name)) return LENGTH.test(value);
  if (COLOR_ATTRIBUTES.has(name)) return COLOR.test(value) || REFERENCE.test(value);
  if (REFERENCE_ATTRIBUTES.has(name)) return REFERENCE.test(value);
  if (KEYWORD_ATTRIBUTES.has(name)) return /^[a-zA-Z]+$/.test(value);
  if (name === 'id') return /^[\w-]+$/.test(value);
  if (name === 'viewBox') return readNumbers(value)?.length === 4;
  if (name === 'stroke-dasharray') return (readNumbers(value)?.length ?? 0) > 0;
  if (name === 'transform' || name === 'gradientTransform') {
    return value.split(/(?<=\))[\s,]*/).filter(Boolean).every((part) => TRANSFORM.test(part));
  }
  return false;
}

/** Returns null when the shape itself is broken. Attributes that are not known are just left out. */
function cleanAttributes(source: string) {
  const attributes = new Map<string, string>();
  for (const [, name, double, single] of source.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    const value = (double ?? single).trim();
    if (name === 'd') {
      if (!isValidPath(value)) return null;
      attributes.set(name, value);
    } else if (name === 'points') {
      const numbers = readNumbers(value);
      if (!numbers || numbers.length === 0 || numbers.length % 2 !== 0) return null;
      attributes.set(name, numbers.join(' '));
    } else if (name === 'style') {
      for (const declaration of value.split(';')) {
        const [property, ...rest] = declaration.split(':');
        const styleValue = rest.join(':').trim();
        if (isSafeAttribute(property.trim(), styleValue)) attributes.set(property.trim(), styleValue);
      }
    } else if (isSafeAttribute(name, value)) {
      attributes.set(name, value);
    }
  }
  return attributes;
}

/**
 * Rebuilds the SVG only with known shapes and attributes: no scripts, links or anything loaded from outside.
 * Returns null when it is broken or uses something the app cannot draw.
 */
export function cleanSvg(source: string): string | null {
  if (source.length > MAX_SVG_LENGTH) {
    return null;
  }
  const markup = source
    .replace(/<\?[^>]*\?>|<!DOCTYPE[^>[]*>|<!--[\s\S]*?-->/gi, '')
    .trim();
  const token = /<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"<>]*"|'[^'<>]*'))*)\s*(\/?)>|[^<>]+/y;
  const openTags: string[] = [];
  let ignoredDepth = 0;
  let output = '';
  let isClosed = false;

  while (token.lastIndex < markup.length) {
    const match = token.exec(markup);
    if (!match || isClosed) {
      return null;
    }
    const [text, closing, tag, attributeText, selfClosing] = match;
    if (tag === undefined) {
      if (ignoredDepth === 0 && text.trim()) return null;
      continue;
    }

    const isIgnored = ignoredDepth > 0 || IGNORED_TAGS.has(tag) || tag.includes(':');
    if (closing) {
      if (openTags.pop() !== tag) return null;
      if (ignoredDepth > 0) ignoredDepth -= 1;
      else output += `</${tag}>`;
      isClosed = openTags.length === 0;
      continue;
    }

    const isRoot = openTags.length === 0;
    if (isRoot !== (tag === 'svg') || openTags.length >= MAX_DEPTH) return null;
    if (!isIgnored) {
      const attributes = TAGS.has(tag) ? cleanAttributes(attributeText) : null;
      if (!attributes) return null;
      if (isRoot) {
        const [width, height] = [attributes.get('width'), attributes.get('height')].map((size) => parseFloat(size ?? ''));
        if (!attributes.has('viewBox')) {
          if (!(width > 0 && height > 0)) return null;
          attributes.set('viewBox', `0 0 ${width} ${height}`);
        }
        // The app chooses the size.
        attributes.delete('width');
        attributes.delete('height');
      }
      const written = [...attributes].map(([name, value]) => ` ${name}="${value}"`).join('');
      output += `<${tag}${isRoot ? ' xmlns="http://www.w3.org/2000/svg"' : ''}${written}${selfClosing ? '/' : ''}>`;
    }
    if (!selfClosing) {
      openTags.push(tag);
      if (isIgnored) ignoredDepth += 1;
    }
  }

  const hasShape = /<(?:path|circle|ellipse|rect|line|polyline|polygon)\b/.test(output);
  return isClosed && hasShape ? output : null;
}
