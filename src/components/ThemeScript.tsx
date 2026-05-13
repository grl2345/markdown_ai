export function ThemeScript() {
  const code = `
(function () {
  try {
    var ls = localStorage.getItem('tp:theme');
    var dark = ls === 'dark' || (!ls && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (e) {}
})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
