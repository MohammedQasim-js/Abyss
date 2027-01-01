import test from 'node:test';
import assert from 'node:assert/strict';
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AbyssMarkdown from '@/components/companion/AbyssMarkdown';
import { CompanionLoadingIndicator } from '@/components/companion/CompanionLoadingIndicator';

function renderMarkdown(content: string): string {
  return renderToStaticMarkup(React.createElement(AbyssMarkdown, { content }));
}

test('AbyssMarkdown renders headings, emphasis, lists, quotes, code, and safe links', () => {
  const markdown = [
    '# Main title',
    '',
    '## Subtitle',
    '',
    '**bold text** and *italic text* and `inline()` code.',
    '',
    '- first item',
    '- second item',
    '',
    '1. ordered one',
    '2. ordered two',
    '',
    '> quoted insight',
    '',
    '```js',
    'const answer = 42;',
    '```',
    '',
    '[OpenRouter](https://openrouter.ai/docs)',
  ].join('\n');

  const html = renderMarkdown(markdown);
  assert.ok(html.includes('<h1>Main title</h1>'));
  assert.ok(html.includes('<h2>Subtitle</h2>'));
  assert.ok(html.includes('<strong>bold text</strong>'));
  assert.ok(html.includes('<em>italic text</em>'));
  assert.ok(html.includes('<code>inline()</code>'));
  assert.ok(html.includes('<ul>'));
  assert.ok(html.includes('<li>first item</li>'));
  assert.ok(html.includes('<ol>'));
  assert.ok(html.includes('<li>ordered one</li>'));
  assert.ok(html.includes('<blockquote>'));
  assert.ok(html.includes('<pre>'));
  assert.ok(html.includes('language-js'));
  assert.ok(html.includes('const answer = 42;'));
  assert.ok(html.includes('href="https://openrouter.ai/docs"'));
  assert.ok(html.includes('target="_blank"'));
  assert.ok(html.includes('rel="noopener noreferrer"'));
  assert.ok(html.includes('>OpenRouter</a>'));
});

test('AbyssMarkdown renders GFM tables', () => {
  const markdown = [
    '| Planet | Moons |',
    '| --- | --- |',
    '| Earth | 1 |',
    '| Mars | 2 |',
  ].join('\n');
  const html = renderMarkdown(markdown);
  assert.ok(html.includes('<table>'));
  assert.ok(html.includes('<thead>'));
  assert.ok(html.includes('<th>Planet</th>'));
  assert.ok(html.includes('<th>Moons</th>'));
  assert.ok(html.includes('<tbody>'));
  assert.ok(html.includes('<td>Earth</td>'));
  assert.ok(html.includes('<td>1</td>'));
  assert.ok(html.includes('<td>Mars</td>'));
});

test('AbyssMarkdown blocks raw HTML and javascript/data URLs while escaping code blocks', () => {
  const rawHtml = renderMarkdown(
    'Hello <script>alert("xss")</script> <img src=x onerror="alert(1)"> <b>raw</b> world'
  );
  assert.ok(rawHtml.includes('Hello'));
  assert.ok(rawHtml.includes('world'));
  assert.equal(rawHtml.includes('<script'), false);
  assert.equal(rawHtml.includes('<img'), false);
  assert.equal(rawHtml.includes('onerror='), false);

  const injectedLink = renderMarkdown(
    '[blocked](javascript:alert(1)) [data](data:text/html,<script>alert(1)</script>)'
  );
  assert.equal(injectedLink.includes('javascript:'), false);
  assert.equal(injectedLink.includes('data:text/html'), false);
  assert.equal(injectedLink.includes('<script'), false);
  assert.equal(injectedLink.includes('<a '), false);
  assert.ok(injectedLink.includes('<span>blocked</span>'));

  const relativeLink = renderMarkdown('[relative](/app/explorer)');
  assert.equal(relativeLink.includes('<a '), false);
  assert.ok(relativeLink.includes('<span>relative</span>'));

  const codeFence = renderMarkdown('```html\n<script>alert(1)</script>\n```');
  assert.equal(codeFence.includes('<script>'), false);
  assert.ok(codeFence.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));

  const inlineCode = renderMarkdown('Use `<b>tag</b>` safely');
  assert.equal(inlineCode.includes('<b>tag'), false);
  assert.ok(inlineCode.includes('&lt;b&gt;tag&lt;/b&gt;'));
});

test('AbyssMarkdown renders safe inline and display LaTeX', () => {
  const inline = renderMarkdown('Mass-energy equivalence is $E = mc^2$ in relativity.');
  assert.ok(inline.includes('class="katex"'));
  assert.ok(inline.includes('<math'));
  assert.equal(inline.includes('$E = mc^2$'), false);

  const display = renderMarkdown('$$\nr_s = \\frac{2GM}{c^2}\n$$');
  assert.ok(display.includes('class="katex-display"'));
  assert.ok(display.includes('<mfrac>'));
  assert.equal(display.includes('$$'), false);

  const unsafeCommand = renderMarkdown(
    '$\\href{javascript:alert(1)}{click}$ $\\htmlClass{evil}{x}$'
  );
  assert.equal(unsafeCommand.includes('href="javascript:'), false);
  assert.equal(unsafeCommand.includes('class="evil"'), false);
});

test('AbyssMarkdown never auto-loads markdown images', () => {
  const safeImage = renderMarkdown('![diagram](https://example.com/diagram.png)');
  assert.equal(safeImage.includes('<img'), false);
  assert.ok(safeImage.includes('href="https://example.com/diagram.png"'));
  assert.ok(safeImage.includes('[diagram]'));

  const unsafeImage = renderMarkdown('![tracker](javascript:alert(1))');
  assert.equal(unsafeImage.includes('<img'), false);
  assert.equal(unsafeImage.includes('javascript:'), false);
  assert.ok(unsafeImage.includes('[tracker]'));
});

test('CompanionLoadingIndicator exposes an accessible loading state', () => {
  const html = renderToStaticMarkup(React.createElement(CompanionLoadingIndicator));
  assert.ok(html.includes('role="status"'));
  assert.ok(html.includes('data-testid="abyss-ai-loading"'));
  assert.ok(html.includes('Abyss AI is thinking through the astronomy...'));
});
