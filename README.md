KeepLinks - Extract Target Links

A lightweight userscript that extracts all final destination URLs from protected link lists on keeplinks.org with a single click—no need to open each redirect link manually.

Features

• One-Click Extraction: Automatically detects unlocked link lists (a.lgl-ob) and adds an Extract Target Links button in the top-right corner.
• Clean URL Output: Displays only resolved target URLs in a clean overlay box, automatically selecting them once finished.
• Live Progress Counter: Shows real-time extraction progress (Processed X of Y...) directly in the top bar.
• One-Click Copy: Includes a Copy Links button to copy all extracted URLs straight to your clipboard.
• Automatic Dark Mode: Adapts to your browser's color scheme or KeepLinks' built-in dark theme.
• Zero External Dependencies: Runs purely with native browser APIs (fetch and MutationObserver).

How to Use

1. Install this script using Violentmonkey, Tampermonkey, or Greasemonkey.
2. Open any keeplinks.org link page and solve the captcha / password prompt as usual.
3. Once the list of links appears, click the red Extract Target Links button in the top-right corner.
4. Wait for the progress counter to finish, then click Copy Links (or press Ctrl+C / Cmd+C).

Compatibility

• Tested on Violentmonkey and Tampermonkey (Chrome, Firefox, Edge, Brave).

License

Released under the MIT License.
