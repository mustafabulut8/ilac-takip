/**
 * Kaynaktan kullanıcıya görünen metinleri çıkarır (TypeScript derleyicisiyle): JSX metni,
 * metin özellikleri (label, title…), uyarı pencereleri, hata iletileri, bildirim, e-posta ve
 * PDF şablonları. Günlük (logger), geliştirici hataları ve kod dizeleri alınmaz.
 */
import * as ts from 'typescript';

import type { CopyKind } from './copy-style';

declare const require: (id: string) => unknown;
const fs = require('fs') as {
  readdirSync(path: string, options: { withFileTypes: true }): Entry[];
  readFileSync(path: string, encoding: 'utf8'): string;
};
const { join, relative } = require('path') as {
  join(...parts: string[]): string;
  relative(from: string, to: string): string;
};
type Entry = { name: string; isDirectory(): boolean };

export type CopyEntry = { file: string; line: number; kind: CopyKind; text: string };

const LABEL_PROPS = new Set([
  'label',
  'title',
  'confirmLabel',
  'cancelLabel',
  'primaryLabel',
  'tabBarLabel',
]);
const SENTENCE_PROPS = new Set(['message', 'hint', 'description']);
const SKIPPED_PROPS = new Set(['testID', 'name', 'icon', 'href', 'nativeID', 'keyboardType']);
const LABEL_KEYS = new Set(['label', 'title', 'confirmLabel', 'tabBarLabel']);
const SENTENCE_KEYS = new Set(['body', 'message', 'userMessage', 'description']);
/** Bu çağrıların bağımsız değişkenleri kullanıcıya görünmez. */
const SKIPPED_CALLS =
  /^(logger\.|console\.|this\.logger|log\.|this\.(failure|attempt|quietly|requireOnline)$|require$|.*\.from$|.*\.rpc$|.*\.select$|.*\.eq$|.*\.in$|.*\.is$|.*\.order$|.*Item$|.*\.env\.get$|Deno\.)/;
const SKIPPED_NEW = /^(Error|TypeError|RangeError|Response|RegExp|URL|Date)$/;
/** Metin değil kod gibi görünen dizeler: tanımlayıcı, yol, CSS, SQL. */
const CODE_LIKE = /^[\w.\/:@#*+-]*$|^[a-z_]+(\.[a-z_]+)+$/;
const SINGLE_WORD = /^[A-ZÇĞİÖŞÜ]([a-zçğıöşü]+|[A-ZÇĞİÖŞÜ]+)[.!?…]?$/;
const PROSE = /[a-zA-ZçğıöşüÇĞİÖŞÜ]{2,}/;
const CSS_LIKE = /[{;]\s*[a-z-]+\s*:|\d+px\b|rgba?\(/;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory())
      return ['__tests__', 'test-utils', 'types', 'node_modules', '_shared'].includes(entry.name)
        ? []
        : sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.(test|d)\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

function textOf(node: ts.Node): string {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isJsxText(node)) return node.text;
  return node.getText().slice(1, -1); // şablon: ${…} yer tutucularıyla
}

function calleeOf(node: ts.CallExpression | ts.NewExpression): string {
  return node.expression.getText().replace(/\s+/g, '');
}

/** `undefined`: bu düğüm karar vermez, bir üste bakılır; `null`: metin görünmez. */
type Verdict = CopyKind | null | undefined;
type Place = { inErrors: boolean; inValidation: boolean };

function attributeKind(attribute: ts.JsxAttribute): Verdict {
  const prop = attribute.name.getText();
  if (SKIPPED_PROPS.has(prop) || /style|Style|Color|color/.test(prop)) return null;
  if (LABEL_PROPS.has(prop)) return 'label';
  return SENTENCE_PROPS.has(prop) ? 'sentence' : 'text';
}

function propertyKind(property: ts.PropertyAssignment, place: Place): Verdict {
  // Doğrulama iletileri alan adıyla (title, kinds…) tutulur; anahtar, metnin türü değildir.
  if (place.inValidation) return 'text';
  const key = property.name.getText().replace(/['"]/g, '');
  if (LABEL_KEYS.has(key)) return 'label';
  return SENTENCE_KEYS.has(key) ? 'sentence' : 'text';
}

function argumentKind(callee: string, index: number, place: Place): Verdict {
  if (/Alert\.alert$/.test(callee)) return index === 0 ? 'label' : 'sentence';
  // AppError(message, userMessage): ilki geliştirici iletisidir, ikincisi kullanıcıya görünür.
  if (callee === 'super') return place.inErrors && index === 1 ? 'sentence' : null;
  if (callee === 'userMessageOf') return index === 1 ? 'sentence' : null;
  return 'text';
}

function callKind(call: ts.CallExpression | ts.NewExpression, child: ts.Node, place: Place) {
  const callee = calleeOf(call);
  if (SKIPPED_CALLS.test(callee)) return null;
  if (ts.isNewExpression(call) && SKIPPED_NEW.test(callee)) return null;
  return argumentKind(callee, call.arguments?.indexOf(child as ts.Expression) ?? -1, place);
}

function isComparison(node: ts.Node): boolean {
  return ts.isBinaryExpression(node) && /^[=!]==?$/.test(node.operatorToken.getText());
}

/** Altındaki dizeler kod (içe aktarma, karşılaştırma, `case`, tür); kullanıcıya görünmez. */
function isCodePosition(node: ts.Node): boolean {
  return (
    ts.isImportDeclaration(node) ||
    ts.isExportDeclaration(node) ||
    ts.isCaseClause(node) ||
    ts.isLiteralTypeNode(node) ||
    isComparison(node)
  );
}

function verdictAt(parent: ts.Node, child: ts.Node, place: Place): Verdict {
  if (ts.isJsxAttribute(parent)) return attributeKind(parent);
  if (ts.isPropertyAssignment(parent) && parent.initializer === child)
    return propertyKind(parent, place);
  if (ts.isCallExpression(parent) || ts.isNewExpression(parent))
    return callKind(parent, child, place);
  if (ts.isJsxElement(parent) || ts.isJsxFragment(parent)) return 'text';
  return isCodePosition(parent) ? null : undefined;
}

/** Metnin kullanıcıya görünüp görünmediği ve görünüyorsa türü. */
function kindOf(node: ts.Node, file: string): CopyKind | null {
  const place = { inErrors: /\/errors\//.test(file), inValidation: /\/validation\//.test(file) };
  let child: ts.Node = node;
  for (let parent = node.parent; parent; child = parent, parent = parent.parent) {
    const verdict = verdictAt(parent, child, place);
    if (verdict !== undefined) return verdict;
  }
  return 'text';
}

function isProse(text: string): boolean {
  const trimmed = text.trim();
  if (!PROSE.test(trimmed) || CSS_LIKE.test(trimmed)) return false;
  // Tek kelime: büyük harfle başlayan kelime metindir ("Kaydet"); küçük harfli ya da
  // noktalı, alt çizgili, yollu dizeler anahtardır ("sade", "dose_logs", "u:1:medications").
  if (!/\s/.test(trimmed)) return SINGLE_WORD.test(trimmed);
  return !CODE_LIKE.test(trimmed);
}

function collectFile(file: string, root: string): CopyEntry[] {
  const source = fs.readFileSync(file, 'utf8');
  const kindOfScript = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kindOfScript);
  const entries: CopyEntry[] = [];
  const visit = (node: ts.Node) => {
    const isText =
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node) ||
      ts.isJsxText(node);
    if (isText) {
      const text = textOf(node).replace(/\s+/g, ' ').trim();
      const kind = isProse(text) ? kindOf(node, file) : null;
      // Tek kelimelik büyük harfli dize başlık yerinde metindir, başka yerde koddur ("POST").
      const isCodeWord = /^[A-ZÇĞİÖŞÜ]+$/.test(text) && kind !== 'label';
      if (kind && !isCodeWord) {
        const line = sf.getLineAndCharacterOfPosition(node.getStart()).line + 1;
        entries.push({ file: relative(root, file), line, kind, text });
      }
    }
    if (ts.isTemplateExpression(node)) {
      node.templateSpans.forEach((span) => visit(span.expression));
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return entries;
}

/** `dirs` altındaki bütün kaynak dosyalarının görünen metinleri; yollar `root`'a göredir. */
export function collectUiCopy(root: string, dirs: string[]): CopyEntry[] {
  return dirs.flatMap((dir) => sourceFiles(join(root, dir)).flatMap((f) => collectFile(f, root)));
}
