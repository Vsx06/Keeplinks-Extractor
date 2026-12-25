// ==UserScript==
// @name         KeepLinks - Extract Target Links
// @namespace    https://github.com/Vsx06/Keeplinks-Extractor
// @version      1.0.0
// @description  Extracts destination URLs from protected link lists on keeplinks.org with one click.
// @author       vsx06
// @license      MIT
// @homepageURL  https://github.com/Vsx06/Keeplinks-Extractor
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTQiIGZpbGw9IiNkOTUzNGYiLz48cGF0aCBkPSJNMjYgMzhsMTItMTJNMzQgMjBsNC00YTguNSA4LjUgMCAwIDEgMTIgMTJsLTQgNE0zMCA0NGwtNCA0YTguNSA4LjUgMCAwIDEtMTItMTJsNC00IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+
// @match        *://*.keeplinks.org/*
// @grant        none
// ==/UserScript==

/*
MIT License

Copyright (c) 2026 vsx06

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

(function () {
  'use strict';

  function isDarkMode() {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const rgb = bodyBg.match(/\d+/g);
    let pageIsDark = false;
    if (rgb && rgb.length >= 3) {
      const brightness = (parseInt(rgb[0], 10) * 299 + parseInt(rgb[1], 10) * 587 + parseInt(rgb[2], 10) * 114) / 1000;
      pageIsDark = brightness < 128;
    }
    return (
      prefersDark ||
      pageIsDark ||
      document.body.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark'
    );
  }

  async function extractLinks() {
    const links = [...new Set([...document.querySelectorAll('a.lgl-ob')].map(a => a.href))];
    if (links.length === 0) {
      alert('No links (a.lgl-ob) found on this page.');
      return;
    }

    const dark = isDarkMode();
    const theme = {
      boxBg: dark ? '#1e1e1e' : '#ffffff',
      boxBorder: dark ? '#d9534f' : '#d9534f',
      textBg: dark ? '#121212' : '#ffffff',
      textColor: dark ? '#e0e0e0' : '#000000',
      textBorder: dark ? '#444444' : '#cccccc',
      statusColor: dark ? '#cccccc' : '#333333'
    };

    let container = document.getElementById('kl-extractor-box');
    if (!container) {
      container = document.createElement('div');
      container.id = 'kl-extractor-box';
      container.style.cssText = `position:fixed;top:10px;left:10px;width:90%;max-width:900px;z-index:999999;background:${theme.boxBg};border:3px solid ${theme.boxBorder};padding:10px;box-shadow:0 4px 12px rgba(0,0,0,0.45);border-radius:4px;`;

      const controls = document.createElement('div');
      controls.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:8px;';

      const closeBtn = document.createElement('button');
      closeBtn.textContent = 'Close [X]';
      closeBtn.style.cssText = 'padding:4px 10px;cursor:pointer;background:#d9534f;color:#fff;border:none;font-weight:bold;border-radius:3px;';
      closeBtn.onclick = () => container.remove();

      const copyBtn = document.createElement('button');
      copyBtn.textContent = 'Copy Links';
      copyBtn.style.cssText = 'padding:4px 10px;cursor:pointer;background:#5cb85c;color:#fff;border:none;font-weight:bold;border-radius:3px;';
      copyBtn.onclick = async () => {
        const textarea = document.getElementById('kl-extractor-textarea');
        if (!textarea.value) return;

        try {
          await navigator.clipboard.writeText(textarea.value);
          copyBtn.textContent = 'Copied!';
          setTimeout(() => { copyBtn.textContent = 'Copy Links'; }, 1500);
        } catch (err) {
          textarea.select();
          document.execCommand('copy');
          copyBtn.textContent = 'Copied!';
          setTimeout(() => { copyBtn.textContent = 'Copy Links'; }, 1500);
        }
      };

      const statusSpan = document.createElement('span');
      statusSpan.id = 'kl-extractor-status';
      statusSpan.style.cssText = `margin-left:4px;font-family:monospace;font-size:13px;color:${theme.statusColor};font-weight:bold;`;

      const textarea = document.createElement('textarea');
      textarea.id = 'kl-extractor-textarea';
      textarea.style.cssText = `width:100%;height:280px;color:${theme.textColor};background:${theme.textBg};border:1px solid ${theme.textBorder};padding:8px;box-sizing:border-box;font-family:monospace;border-radius:3px;`;

      controls.appendChild(closeBtn);
      controls.appendChild(copyBtn);
      controls.appendChild(statusSpan);
      container.appendChild(controls);
      container.appendChild(textarea);
      document.body.appendChild(container);
    }

    const t = document.getElementById('kl-extractor-textarea');
    const status = document.getElementById('kl-extractor-status');
    t.value = '';
    status.textContent = 'Fetching destination links...';

    const results = [];
    for (const link of links) {
      try {
        const res = await fetch(link);
        if (res.url && !res.url.includes('keeplinks.org')) {
          results.push(res.url);
        } else {
          const text = await res.text();
          const match = text.match(/https?:\/\/(?!www\.keeplinks\.org)[^\s"'<>]+/);
          results.push(match ? match[0] : 'Read error: ' + link);
        }
      } catch (e) {
        results.push('CORS error: ' + link);
      }
      status.textContent = `Processed ${results.length} of ${links.length}...`;
      t.value = results.join('\n');
    }

    status.textContent = `Done (${results.length} of ${links.length})`;
    t.select();
  }

  function addTriggerButton() {
    if (document.getElementById('kl-start-btn')) return;
    if (document.querySelectorAll('a.lgl-ob').length === 0) return;

    const btn = document.createElement('button');
    btn.id = 'kl-start-btn';
    btn.textContent = 'Extract Target Links';
    btn.style.cssText = 'position:fixed;top:15px;right:15px;z-index:999998;padding:10px 16px;background:#d9534f;color:#fff;border:2px solid #fff;border-radius:6px;font-weight:bold;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.3);';
    btn.onclick = extractLinks;
    document.body.appendChild(btn);
  }

  const observer = new MutationObserver(addTriggerButton);
  observer.observe(document.body, { childList: true, subtree: true });
  addTriggerButton();
})();
