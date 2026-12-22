/*
 * Detalhes interativos do site (só enfeite: nada aqui é necessário para usar a vitrine).
 *  1) Cidade da abertura: janelas acendem ao passar o mouse e ficam acesas ao clicar.
 *  2) Cartões de imóvel: foco de luz que segue o mouse e inclinação leve.
 *  3) Números de "Quem somos": contam subindo quando aparecem na tela.
 */
(function () {
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var reduz = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var comMouse = !!(window.matchMedia && window.matchMedia("(hover: hover)").matches);

  // Sorteio com semente fixa: a cidade é sempre a mesma em cada visita.
  function sorteio(semente) {
    return function () {
      semente |= 0; semente = semente + 0x6D2B79F5 | 0;
      var t = Math.imul(semente ^ semente >>> 15, 1 | semente);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // ===== 0) Céu em camadas (estrelas, sol e lua, nuvens, pássaros e dois planos de prédios) =====
  var heroCeu = $(".hero"), ceu = $("#ceu");
  if (heroCeu && ceu) {
    var rc = sorteio(21), h = "", i;
    // Estrelas: aparecem forte à noite (modo escuro) e só um pouco no fim de tarde.
    h += '<div class="camada estrelas" data-p="6">';
    for (i = 0; i < 90; i++) {
      var tam = rc() < 0.12 ? 3 : rc() < 0.4 ? 2 : 1.4;
      h += '<span class="estrela" style="left:' + (rc() * 100).toFixed(1) + "%;top:" + (rc() * 58).toFixed(1) + "%;width:" + tam + "px;height:" + tam + "px;--d:" + (2 + rc() * 4).toFixed(1) + "s;--a:" + (rc() * 6).toFixed(1) + 's"></span>';
    }
    h += "</div>";
    h += '<div class="camada astros" data-p="10"><div class="sol"></div><div class="lua"></div></div>';
    h += '<div class="nuvem n1"></div><div class="nuvem n2"></div><div class="nuvem n3"></div>';
    h += '<div class="meteoro"></div>';
    // Pássaros cruzando o céu (só no fim de tarde).
    for (i = 0; i < 4; i++) {
      h += '<svg class="passaro" viewBox="0 0 24 10" style="--t:' + (26 + i * 5) + "s;--a:" + (i * 4.5) + "s;--y:" + (14 + i * 6) + '%;--e:' + (0.8 + i * 0.12).toFixed(2) + '"><path d="M1 8 Q6 0 12 7 Q18 0 23 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    }
    // Dois planos de prédios ao fundo: mais claros e esfumaçados quanto mais longe.
    var plano = function (classe, p, minL, maxL, minA) {
      var x = -30, out = '<div class="camada ' + classe + '" data-p="' + p + '">';
      while (x < 1800) {
        // Muitas torres esguias e poucas largas; alturas bem variadas; algumas com recuo no topo ou antena.
        var w = minL + Math.pow(rc(), 1.6) * (maxL - minL), alt = minA + Math.pow(rc(), 0.8) * (100 - minA);
        var degrau = w > 40 && rc() < 0.4, ant = !degrau && rc() < 0.35, estilo = "width:" + w.toFixed(0) + "px;height:" + alt.toFixed(0) + "%;filter:brightness(" + (0.9 + rc() * 0.2).toFixed(2) + ")";
        if (degrau) { var ins = (6 + rc() * 7).toFixed(0), tp = (10 + rc() * 14).toFixed(0); estilo += ";clip-path:polygon(" + ins + "px 0,calc(100% - " + ins + "px) 0,calc(100% - " + ins + "px) " + tp + "%,100% " + tp + "%,100% 100%,0 100%,0 " + tp + "%," + ins + "px " + tp + "%)"; }
        // Só o plano do meio tem luzinhas soltas, poucas, piscando 1x por minuto.
        var luzes = "";
        if (classe === "meio" && rc() < 0.55) {
          var qtd = 1 + (rc() < 0.4 ? 1 : 0), colunas = Math.floor((w - 12) / 12);
          for (var z = 0; z < qtd && colunas > 0; z++) luzes += '<i class="lz" style="left:' + (6 + Math.floor(rc() * colunas) * 12) + "px;bottom:" + (10 + Math.floor(rc() * 6) * 17) + "px;--d:-" + (rc() * 60).toFixed(1) + 's"></i>';
        }
        out += '<b class="fundo' + (ant ? " ant" : "") + '" style="' + estilo + '">' + luzes + "</b>";
        x += w + 1 + rc() * 3;
      }
      return out + "</div>";
    };
    h += plano("longe", 14, 22, 78, 38) + '<div class="neblina"></div>' + plano("meio", 26, 26, 86, 32);
    ceu.innerHTML = h;

    // Parallax: as camadas se mexem de leve com o mouse (cada uma num ritmo).
    var camadas = ceu.querySelectorAll(".camada"), paralaxeEsperando = false;
    if (comMouse && !reduz) {
      heroCeu.addEventListener("pointermove", function (e) {
        if (paralaxeEsperando) return;
        paralaxeEsperando = true;
        window.requestAnimationFrame(function () {
          paralaxeEsperando = false;
          var r = heroCeu.getBoundingClientRect();
          var px = (e.clientX - r.left) / (r.width || 1) - 0.5, py = (e.clientY - r.top) / (r.height || 1) - 0.5;
          for (var c = 0; c < camadas.length; c++) {
            var f = Number(camadas[c].getAttribute("data-p")) || 0;
            camadas[c].style.transform = "translate3d(" + (-px * f).toFixed(1) + "px," + (-py * f * 0.4).toFixed(1) + "px,0)";
          }
        });
      });
    }
  }

  // ===== 1) Cidade de janelas =====
  var hero = $(".hero"), cidade = $("#cidade");
  if (hero && cidade) {
    var dica = $("#cidadeDica"), reset = $("#cidadeReset"), toast = $("#cidadeToast");
    var fixas = 0, completos = 0, larguraFeita = 0, toastTimer = null;
    var textoDica = "";
    dica.textContent = textoDica;

    var constroi = function () {
      var largura = hero.clientWidth || window.innerWidth || 1024;
      larguraFeita = largura;
      var r = sorteio(7), x = 0, html = "", k = 0, ultimaAltura = 0;
      fixas = 0; completos = 0;
      // Os prédios nunca passam da altura da área (não cobrem o texto): cada fileira de janelas ocupa 28px.
      var alt = cidade.clientHeight || 220, maxRows = Math.max(4, Math.floor((alt - 70) / 18));
      while (x < largura) {
        var dens = r() < 0.12 ? 0 : 0.18 + r() * 0.34, cols = 3 + Math.floor(r() * 4), rows = 0, js = "", n = 0;
        // Alturas bem diferentes: vizinhos sempre com 3+ andares de diferença.
        do { rows = 6 + Math.floor(r() * (maxRows - 5)); } while (Math.abs(rows - ultimaAltura) < 4 && maxRows > 14);
        ultimaAltura = rows;
        // Alguns prédios têm recuo no topo (como nas torres de verdade): as janelas das pontas do topo somem.
        var degrau = rows >= 8 && r() < 0.6, kk = cols >= 7 ? 2 : 1, tier = 2 + Math.floor(r() * 3);
        for (var q = 0; q < cols * rows; q++) {
          var lin = Math.floor(q / cols), col = q % cols;
          if (degrau && lin < tier && col >= cols - kk) { js += '<i class="j vz"></i>'; continue; }
          n++;
          var s = r();
          // Algumas janelas já nascem acesas (fixas); parte delas pisca 1x por minuto, cada uma em momento sorteado (--dl).
          var viva = s < dens, pisca = viva && r() < 0.25;
          js += '<i class="j' + (viva ? (pisca ? ' p' : '') + ' v" style="--dl:-' + (r() * 60).toFixed(1) + 's' : "") + '"></i>';
        }
        var cp = "";
        var lado = Math.round(cols * 15 * (0.35 + r() * 0.25));
        cp = ";--lado:" + lado + "px;filter:brightness(" + (0.9 + r() * 0.22).toFixed(2) + ")";
        if (degrau) { var X = kk * 15 + 3, Y = tier * 18 + 8; cp += ";clip-path:polygon(0 0,calc(100% - " + X + "px) 0,calc(100% - " + X + "px) " + Y + "px,100% " + Y + "px,100% 100%,0 100%)"; }
        var antena = !degrau && rows >= maxRows - 3 && r() < 0.6;
        html += '<div class="pred" style="--cols:' + cols + ";--i:" + k + cp + '" data-total="' + n + '" data-fixas="0">' + (antena ? '<s class="antena"></s>' : "") + js + "</div>";
        x += cols * 15 + 8 + lado - 6; k++;
      }
      cidade.innerHTML = html;
      atualizaPainel();
    };

    var atualizaPainel = function () {
      if (!fixas && !completos) { dica.textContent = textoDica; reset.hidden = true; return; }
      dica.textContent = "✨ " + fixas + (fixas === 1 ? " janela acesa" : " janelas acesas") + (completos ? " · " + completos + (completos === 1 ? " prédio completo" : " prédios completos") : "");
      reset.hidden = false;
    };

    var acende = function (j) {
      if (j.classList.contains("fixa")) return;
      j.classList.add("acesa");
      clearTimeout(j._t);
      j._t = setTimeout(function () { j.classList.remove("acesa"); }, 2600);
    };

    var ultimo = null, esperando = false;
    var toca = function (x, y) {
      var el = document.elementFromPoint(x, y);
      if (el && el.classList && el.classList.contains("j")) {
        if (el !== ultimo) {
          ultimo = el;
          // Só algumas janelas acendem ao passar o mouse (sorteio), e às vezes uma outra do mesmo prédio.
          if (Math.random() < 0.5) acende(el);
          if (Math.random() < 0.2) { var irmas = el.parentNode.querySelectorAll(".j:not(.vz)"); acende(irmas[Math.floor(Math.random() * irmas.length)]); }
        }
      } else ultimo = null;
    };
    cidade.addEventListener("pointermove", function (e) {
      if (esperando) return;
      esperando = true;
      window.requestAnimationFrame(function () { esperando = false; toca(e.clientX, e.clientY); });
    });
    cidade.addEventListener("pointerleave", function () { ultimo = null; });

    var fagulhas = function (pred) {
      if (reduz) return;
      var cx = pred.offsetLeft + pred.offsetWidth / 2, topo = pred.offsetTop;
      for (var k = 0; k < 16; k++) {
        var f = document.createElement("s");
        f.className = "fagulha";
        var ang = (Math.PI * 2 * k) / 16, dist = 50 + Math.random() * 60;
        f.style.cssText = "left:" + cx + "px;top:" + topo + "px;--dx:" + Math.round(Math.cos(ang) * dist) + "px;--dy:" + Math.round(Math.sin(ang) * dist - 30) + "px";
        cidade.appendChild(f);
        setTimeout(function (el) { return function () { el.remove(); }; }(f), 1100);
      }
    };

    var avisa = function (html) {
      toast.innerHTML = html; toast.hidden = false;
      toast.classList.remove("some"); void toast.offsetWidth; toast.classList.add("entra");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.hidden = true; toast.classList.remove("entra"); }, 6500);
    };

    var celebra = function (pred) {
      completos++;
      pred.classList.add("completo");
      fagulhas(pred);
      avisa(completos >= 3
        ? "🌆 <b>Cidade iluminada!</b> Agora é só escolher o seu endereço. <a href=\"#imoveis\">Ver imóveis ↓</a>"
        : "🏙️ <b>Prédio completo!</b> Gostou desse endereço? <a href=\"#imoveis\">Ver imóveis ↓</a>");
    };

    cidade.addEventListener("click", function (e) {
      var j = e.target.closest ? e.target.closest(".j") : null;
      if (!j) return;
      var pred = j.parentNode, liga = !j.classList.contains("fixa");
      j.classList.toggle("fixa", liga);
      j.classList.remove("acesa");
      fixas += liga ? 1 : -1;
      pred.dataset.fixas = String(Number(pred.dataset.fixas) + (liga ? 1 : -1));
      if (liga && pred.dataset.fixas === pred.dataset.total) celebra(pred);
      else if (!liga && pred.classList.contains("completo")) { pred.classList.remove("completo"); completos = Math.max(0, completos - 1); }
      atualizaPainel();
    });

    reset.addEventListener("click", function () { constroi(); toast.hidden = true; });

    constroi();
    var ultimaLargura = larguraFeita, tr = null;
    window.addEventListener("resize", function () {
      clearTimeout(tr);
      tr = setTimeout(function () {
        var l = hero.clientWidth || window.innerWidth;
        if (Math.abs(l - ultimaLargura) > 60) { ultimaLargura = l; constroi(); }
      }, 250);
    });
  }

  // ===== 2) Cartões: foco de luz e inclinação =====
  var grade = $("#grade");
  if (grade && comMouse && !reduz) {
    var cartaoDe = function (e) { return e.target.closest ? e.target.closest(".cartao") : null; };
    grade.addEventListener("pointermove", function (e) {
      var c = cartaoDe(e); if (!c) return;
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      c.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
      c.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
    });
    grade.addEventListener("pointerout", function (e) {
      var c = cartaoDe(e);
      if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
      c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg");
    });
  }

  // ===== 3) Números que contam subindo =====
  var numeros = $("#numeros");
  if (numeros && "IntersectionObserver" in window && !reduz) {
    var conta = function (el) {
      var alvo = parseInt(el.textContent, 10);
      if (!alvo || alvo < 1) return;
      var ini = null;
      el.textContent = "0";
      var passo = function (t) {
        if (ini === null) ini = t;
        var p = Math.min(1, (t - ini) / 1100), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        el.textContent = String(v);
        if (p < 1) window.requestAnimationFrame(passo);
      };
      window.requestAnimationFrame(passo);
    };
    var obs = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (!i.isIntersecting) return;
        obs.disconnect();
        numeros.querySelectorAll("b").forEach(conta);
      });
    }, { threshold: 0.4 });
    obs.observe(numeros);
  }
})();
