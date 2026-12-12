/** Small test pages. Each one leans on a different part of the engine. */
export const SAMPLES: { name: string; html: string }[] = [
  {
    name: 'Article',
    html: `<!doctype html>
<html>
<head><title>Article</title></head>
<body>
<h1>Why paper maps still matter</h1>
<p>On a long trip the phone battery dies, the signal drops and the <b>paper map</b> in the glovebox becomes the most useful thing in the car. It never needs charging and it shows the <i>whole</i> region at once.</p>
<h2>What to look for</h2>
<ul>
<li>A scale you can read at a glance</li>
<li>Contour lines for hilly areas</li>
<li>An index of towns on the back</li>
</ul>
<p>Read more on the <a href="#">travel page</a>.</p>
</body>
</html>`,
  },
  {
    name: 'Inline styles',
    html: `<body>
<div style="background: #fff3c4">A highlighted note with <span style="color: #b42318; font-weight: bold">red bold</span> text inside it.</div>
<p style="font-size: 24px">Larger text that should wrap across a few lines once the window is narrow enough to force it.</p>
<p style="color: #2f4b7c">Blue paragraph &amp; an ampersand, a &lt;tag&gt; and an em dash &mdash; all decoded.</p>
<hr>
<p>Line one<br>Line two after a break</p>
</body>`,
  },
  {
    name: 'Preformatted',
    html: `<body>
<h3>Config</h3>
<pre>server {
  listen 8080;
  root /var/www;
}</pre>
<blockquote>Quoted text is indented on both sides.</blockquote>
<p>Some <code>inline code</code> in a sentence.</p>
</body>`,
  },
  {
    name: 'Layout stress (fails today)',
    html: `<body style="font-family: sans-serif">
<div style="display: flex; gap: 12px">
  <div style="background: #dbeafe; padding: 12px; width: 120px">Flex item one</div>
  <div style="background: #dcfce7; padding: 12px; width: 120px">Flex item two</div>
</div>
<table border="1"><tr><td>Cell A</td><td>Cell B</td></tr><tr><td>Cell C</td><td>Cell D</td></tr></table>
<img src="logo.png" width="80" height="40" style="float: right">
<p style="text-align: center">Centered text</p>
</body>`,
  },
]
