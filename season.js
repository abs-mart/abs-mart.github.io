// These are one-time transitions in Japan, independent of the visitor's timezone.
(() => {
  const regular = Date.parse("2026-12-26T00:00:00+09:00");
  const newYear = Date.parse("2027-01-01T00:00:00+09:00");
  const newYearEnd = Date.parse("2027-01-08T00:00:00+09:00");
  const editionAt = now => now < regular ? "christmas" : now >= newYear && now < newYearEnd ? "newyear" : "regular";
  const local = ["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  const preview = local && new URLSearchParams(location.search).get("preview");
  const fixed = ["christmas","regular","newyear"].includes(preview);
  const edition = fixed ? preview : editionAt(Date.now());
  document.documentElement.dataset.edition = edition;

  // Schedule only the next boundary. Recheck on wake and bfcache restores.
  if (!fixed) {
    let timer;
    const check = () => {
      clearTimeout(timer);
      const now = Date.now();
      if (editionAt(now) !== edition) {
        location.reload();
        return;
      }
      const next = [regular, newYear, newYearEnd].find(time => time > now);
      if (next) timer = setTimeout(check, Math.min(next - now, 2147483647));
    };
    check();
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  }

  const details = {
    christmas: ["christmas","santa_peace_v2_640.webp 640w, santa_peace_v2_960.webp 960w, santa_peace_v2_full.webp?v=2 1254w","クリスマス・トイランド","#102b40"],
    regular: ["regular","welcome_640.webp?v=20261230-v5 640w, welcome_960.webp?v=20261230-v5 960w, welcome_1254.webp?v=20261230-v5 1254w","無料ゲーム＆便利ツール","#21101c"],
    newyear: ["newyear","furisode_640.webp 640w, furisode_960.webp 960w, furisode_1254.webp 1254w","遊べるお正月広場","#b21629"]
  };
  const [slug,srcset,title,color] = details[edition];
  const image = document.createElement("link");
  image.rel = "preload";
  image.as = "image";
  image.type = "image/webp";
  image.imageSrcset = srcset;
  image.imageSizes = "(max-width: 452px) calc(100vw - 32px), (max-width: 760px) 420px, 627px";
  image.fetchPriority = "high";
  document.head.append(image);
  document.querySelector('meta[name="theme-color"]').content = color;
  if (edition !== "regular") {
    document.querySelector('link[rel="icon"]').href = "favicon-"+slug+".svg";
    for (const field of ["title","image","image:alt"]) {
      const value = field === "title" ? "ABS Mart｜"+title : field === "image"
        ? "https://abs-mart.net/og_"+slug+".jpg?v=20261219"
        : (edition === "christmas" ? "サンタ姿" : "振袖姿")+"のぐろちゃんと雪の広場";
      for(const tag of document.querySelectorAll('meta[property="og:'+field+'"],meta[name="twitter:'+field+'"]')) tag.content=value;
    }
  }
  if (edition !== "christmas") {
    const style = document.createElement("link");
    style.rel = "stylesheet";
    style.href = slug+".css"+new URL(document.currentScript.src).search;
    style.setAttribute("blocking","render");
    document.head.append(style);
  }
})();
