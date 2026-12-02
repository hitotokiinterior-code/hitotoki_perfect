/* =========================================================
   viewport-fix.js  ―  画面を回転させたあとの「レイアウトの崩れ」を防ぐ
   ---------------------------------------------------------
   iOS の WKWebView には、縦⇄横に回転したあと、
     ・画面の高さ（vh / dvh）
     ・セーフエリア（env(safe-area-inset-*)）
   が古い値のまま残り、余白や盤面の大きさがずれたままになることがある。
   また、横画面ではスクロールを許可している画面があり（landscape.css）、
   回転後にスクロール位置が残ると、画面が上にずれて見える。

   そこで、向きが変わったら
     1. スクロール位置を先頭に戻し、
     2. <html> を一瞬 display:none にして、スタイルとレイアウトを強制的に再計算させる
        （同じ処理の中で元に戻すので、画面はちらつかない）。
   回転アニメーションの途中では値が確定しないことがあるので、少し待って2回行う。
   向きが変わったときだけ動く（通常のリサイズでは何もしない）。
   ========================================================= */
(function () {
  'use strict';

  function relayout() {
    try {
      window.scrollTo(0, 0);
      var de = document.documentElement;
      var body = document.body;
      de.scrollTop = 0;
      if (body) body.scrollTop = 0;

      var prev = de.style.display;
      de.style.display = 'none';
      void de.offsetHeight;            // 強制的にレイアウトを走らせる
      de.style.display = prev;
    } catch (e) { /* 失敗しても画面は壊さない */ }
  }

  var t1 = null;
  var t2 = null;
  function schedule() {
    clearTimeout(t1);
    clearTimeout(t2);
    t1 = setTimeout(relayout, 150);
    t2 = setTimeout(relayout, 600);
  }

  window.addEventListener('orientationchange', schedule);

  // orientationchange が飛ばない環境のために、向きのメディアクエリも見る
  if (window.matchMedia) {
    var mq = window.matchMedia('(orientation: landscape)');
    if (mq.addEventListener) mq.addEventListener('change', schedule);
    else if (mq.addListener) mq.addListener(schedule);
  }
})();
