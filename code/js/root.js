// root.js -- THE SITE'S ROOT, for the pages under code/html/: the code names welle's files from its root (data/...,
// generated/..., code/...), as the tools do -- so what loads them (fetch, a Request, a worker) is pointed at the root,
// not at the page's folder. Links between the pages, their #addresses and their history stay the page's own.
// A plain script, the first of each page (before its modules): <script src="../js/root.js"></script>
(() => {
  const ROOT = new URL("../../", document.currentScript.src);
  const rooted = /^(data|generated|code)\//;
  const at = (u) => (typeof u === "string" && rooted.test(u) ? new URL(u, ROOT).href : u);
  const fetchFrom = window.fetch.bind(window);
  window.fetch = (u, o) => fetchFrom(at(u), o);
  window.Request = class extends Request { constructor(u, o) { super(at(u), o); } };
  window.Worker = class extends Worker { constructor(u, o) { super(at(u), o); } };
  window.welleRoot = at;   // (an <img>'s address, a link to a file: welleRoot("generated/welle/pics/x.jpg"))
})();
