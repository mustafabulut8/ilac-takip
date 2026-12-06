import { escapeHtml } from '../html';

describe('escapeHtml', () => {
  it('HTML özel karakterlerini kaçırır', () => {
    expect(escapeHtml(`<b>"Ali" & 'Ayşe'</b>`)).toBe(
      '&lt;b&gt;&quot;Ali&quot; &amp; &#39;Ayşe&#39;&lt;/b&gt;',
    );
  });
});
