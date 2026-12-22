(function () {
  var S = window.SITE, LISTA = window.IMOVEIS || [];
  var $ = function (q, r) { return (r || document).querySelector(q); };
  var $$ = function (q, r) { return Array.prototype.slice.call((r || document).querySelectorAll(q)); };

  // Dados da empresa nos textos e links.
  $$("[data-site]").forEach(function (el) { el.textContent = S[el.dataset.site] || ""; });
  $$("[data-zap]").forEach(function (el) {
    el.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(el.dataset.zap);
    el.target = "_blank"; el.rel = "noopener";
  });
  var mail = $("[data-mail]"); if (mail) { mail.textContent = S.email; mail.href = "mailto:" + S.email; }
  // Redes sociais: só aparecem se o endereço estiver preenchido no config.js.
  ["instagram", "facebook"].forEach(function (r) {
    var url = S[r];
    $$('[data-link="' + r + '"]').forEach(function (a) {
      if (!url) { (a.closest("[data-rede]") || a).hidden = true; return; }
      a.href = url; a.target = "_blank"; a.rel = "noopener";
      if (!a.children.length) a.textContent = (r === "instagram" ? "@" : "/") + url.replace(/\/+$/, "").split("/").pop();
    });
  });
  var crm = $("[data-crm]"); if (crm) crm.href = S.crm;
  $("#ano").textContent = new Date().getFullYear();

  // Modo claro / escuro (a escolha fica guardada neste aparelho).
  var temaBtn = $("#temaBtn"), raiz = document.documentElement;
  function rotuloTema() {
    var escuro = raiz.getAttribute("data-tema") === "escuro";
    temaBtn.setAttribute("aria-label", escuro ? "Mudar para o modo claro" : "Mudar para o modo escuro");
    temaBtn.setAttribute("aria-pressed", escuro);
  }
  temaBtn.addEventListener("click", function () {
    var novo = raiz.getAttribute("data-tema") === "escuro" ? "claro" : "escuro";
    raiz.setAttribute("data-tema", novo);
    try { localStorage.setItem("vm-tema", novo); } catch (e) {}
    rotuloTema();
  });
  rotuloTema();

  // Topo ganha fundo ao rolar.
  var topo = $("#topo");
  var rolou = function () { topo.classList.toggle("fixo", window.scrollY > 40); };
  window.addEventListener("scroll", rolou, { passive: true }); rolou();

  // Menu em tela cheia.
  var btn = $("#menuBtn"), menu = $("#menu");
  function menuAbre(abrir) {
    menu.hidden = !abrir;
    btn.setAttribute("aria-expanded", abrir);
    btn.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
    document.body.style.overflow = abrir ? "hidden" : "";
  }
  btn.addEventListener("click", function () { menuAbre(menu.hidden); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) menuAbre(false); });
  $$(".nav a[data-estagio]").forEach(function (a) {
    a.addEventListener("click", function () { escolheEstagio(a.dataset.estagio); });
  });
  $$("a", menu).forEach(function (a) {
    a.addEventListener("click", function () {
      menuAbre(false);
      if (a.dataset.estagio) escolheEstagio(a.dataset.estagio);
    });
  });

  // Filtros.
  var form = $("#filtros"), grade = $("#grade"), vazio = $("#vazio"), contagem = $("#contagem");
  var estagio = "", grupos = { vagas: "" };
  var unicos = function (campo) { return LISTA.map(function (i) { return i[campo]; }).filter(function (v, k, a) { return v && a.indexOf(v) === k; }).sort(); };
  unicos("tipo").forEach(function (t) { form.elements.tipo.add(new Option(t, t)); });
  unicos("regiao").forEach(function (r) { form.elements.regiao.add(new Option(r, r)); });

  var ROTULO = { lancamento: "Lançamento", construcao: "Em construção", pronto: "Pronto para morar" };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function cartao(i, n) {
    var quartos = i.quartos === 0 ? "Studio" : i.quartos + (i.quartos === 1 ? " quarto" : " quartos");
    var ficha = [i.tipo, quartos, i.vagas ? i.vagas + (i.vagas === 1 ? " vaga" : " vagas") : "", i.area].filter(Boolean).join(" · ");
    var idx = LISTA.indexOf(i);
    var fundo = i.foto
      ? '<div class="cartao-fundo" role="img" aria-label="' + esc(i.nome) + '" style="background-image:url(\'' + esc(i.foto) + '\')"></div>'
      : '<div class="cartao-fundo sem" style="--h:' + tom(idx) + '" aria-hidden="true"><svg><use href="#skyline"/></svg></div>';
    return '<button type="button" class="cartao" data-i="' + idx + '" aria-haspopup="dialog">' +
      '<div class="cartao-foto">' + fundo + '<span class="etiqueta ' + i.estagio + '">' + esc(i.destaque || ROTULO[i.estagio]) + '</span></div>' +
      '<div class="cartao-info"><p class="regiao">' + esc(i.regiao) + '</p><h3>' + esc(i.nome) + '</h3>' +
      '<p class="ficha">' + esc(ficha) + '</p><span class="cartao-cta">Ver detalhes →</span></div></button>';
  }
  function tom(idx) { return (idx * 47 + 200) % 360; }

  // Números de verdade a partir dos textos ("R$ 489.000", "85 a 98 m²", "Previsão: dez/2029").
  var MESES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 };
  var valor = function (i) { var n = parseInt(String(i.preco || "").replace(/\D/g, ""), 10); return isNaN(n) ? null : n; };
  var areaMax = function (i) { var ns = String(i.area || "").match(/\d+([.,]\d+)?/g); return ns ? Math.max.apply(null, ns.map(function (x) { return parseFloat(x.replace(",", ".")); })) : 0; };
  var quando = function (i) { if (i.estagio === "pronto") return 0; var m = String(i.entrega || "").toLowerCase().match(/([a-zç]{3})\/(\d{4})/); return m ? Number(m[2]) * 12 + (MESES[m[1]] || 6) : 99999; };
  var semAcento = function (s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };

  // Faixa de preço: o controle vai de 0 a 100 (%), do menor ao maior preço da vitrine.
  var precos = LISTA.map(valor).filter(function (v) { return v; });
  var pMin = precos.length ? Math.min.apply(null, precos) : 0, pMax = precos.length ? Math.max.apply(null, precos) : 0;
  var tetoPreco = function () { var p = Number(form.elements.preco.value); if (p >= 100) return null; var bruto = pMin + (pMax - pMin) * (p / 100); return Math.ceil(bruto / 10000) * 10000; };
  var reais = function (n) { return n >= 1000000 ? "R$ " + (n / 1000000).toFixed(n % 1000000 ? 2 : 0).replace(".", ",").replace(/,?0+$/, "") + " mi" : "R$ " + Math.round(n / 1000) + " mil"; };

  // Diferenciais: só os que existem em algum imóvel (cada um junta nomes parecidos).
  var DIFS = [["Piscina", "piscina"], ["Academia", "academia"], ["Espaço gourmet", "gourmet|churrasqueira"], ["Pet friendly", "pet"], ["Rooftop", "rooftop"], ["Coworking", "coworking"], ["Playground", "playground|brinquedoteca"], ["Salão de festas", "festas"], ["Quadra", "quadra"], ["Segurança 24h", "seguranca|portaria"]];
  var temDif = function (i, k) { var alvo = semAcento((i.diferenciais || []).join(" | ")); return new RegExp(DIFS[k][1]).test(alvo); };
  var difsOn = {};
  $("#chipsDifs").innerHTML = DIFS.map(function (d, k) { return LISTA.some(function (i) { return temDif(i, k); }) ? '<button type="button" data-k="' + k + '">' + esc(d[0]) + "</button>" : ""; }).join("");

  function render() {
    var el = form.elements, teto = tetoPreco(), busca = semAcento(el.q.value.trim()), areaMin = Number(el.area.value) || 0;
    var difs = Object.keys(difsOn);
    var itens = LISTA.filter(function (i) {
      if (estagio && i.estagio !== estagio) return false;
      if (el.tipo.value && i.tipo !== el.tipo.value) return false;
      if (el.regiao.value && i.regiao !== el.regiao.value) return false;
      if (grupos.vagas && (i.vagas || 0) < Number(grupos.vagas)) return false;
      if (el.quartos.value !== "") {
        var q = Number(el.quartos.value);
        if (q === 4 ? i.quartos < 4 : i.quartos !== q) return false;
      }
      if (teto && (valor(i) || Infinity) > teto) return false;
      if (areaMin && areaMax(i) < areaMin) return false;
      if (el.tour.checked && !i.tour) return false;
      if (el.book.checked && !i.book) return false;
      for (var d = 0; d < difs.length; d++) if (!temDif(i, Number(difs[d]))) return false;
      if (busca && semAcento([i.nome, i.regiao, i.tipo, i.descricao, (i.diferenciais || []).join(" ")].join(" ")).indexOf(busca) < 0) return false;
      return true;
    });
    var ord = el.ordem.value;
    if (ord === "menor") itens.sort(function (x, y) { return (valor(x) || Infinity) - (valor(y) || Infinity); });
    else if (ord === "maior") itens.sort(function (x, y) { return (valor(y) || 0) - (valor(x) || 0); });
    else if (ord === "area") itens.sort(function (x, y) { return areaMax(y) - areaMax(x); });
    else if (ord === "entrega") itens.sort(function (x, y) { return quando(x) - quando(y); });
    grade.innerHTML = itens.map(cartao).join("");
    vazio.hidden = itens.length > 0;
    contagem.textContent = itens.length + (itens.length === 1 ? " imóvel encontrado" : " imóveis encontrados");

    // Resumo: preço escolhido, quantos filtros ativos e quantos "mais filtros" estão ligados.
    $("#precoTxt").textContent = teto ? reais(teto) : "Qualquer valor";
    form.elements.preco.style.setProperty("--p", form.elements.preco.value + "%");
    var extras = difs.length + (areaMin ? 1 : 0) + (el.tour.checked ? 1 : 0) + (el.book.checked ? 1 : 0) + (estagio ? 1 : 0) + (grupos.vagas ? 1 : 0) + (teto ? 1 : 0);
    var ativos = extras + (el.tipo.value ? 1 : 0) + (el.regiao.value ? 1 : 0) + (el.quartos.value !== "" ? 1 : 0) + (busca ? 1 : 0);
    var badge = $("#extraBadge"); badge.hidden = !extras; badge.textContent = extras;
    $("#limpar").hidden = !ativos;
  }

  function marcaAbas() {
    $$(".aba").forEach(function (b) { var on = b.dataset.estagio === estagio; b.classList.toggle("ativa", on); b.setAttribute("aria-pressed", on); });
  }
  function escolheEstagio(v) { estagio = v; marcaAbas(); render(); }

  // Botões de quartos e vagas (clicar de novo desmarca).
  $$("[data-grupo]").forEach(function (g) {
    $$("button", g).forEach(function (b) {
      b.addEventListener("click", function () {
        var nome = g.dataset.grupo, ja = b.classList.contains("on");
        $$("button", g).forEach(function (x) { x.classList.remove("on"); });
        grupos[nome] = ja ? "" : b.dataset.v;
        if (!ja) b.classList.add("on");
        render();
      });
    });
  });
  // Diferenciais: pode marcar vários.
  $$("#chipsDifs button").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.dataset.k, on = !difsOn[k];
      if (on) difsOn[k] = true; else delete difsOn[k];
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      render();
    });
  });
  // Mais filtros: abre e fecha o painel extra.
  $("#maisFiltros").addEventListener("click", function () {
    var extra = $("#filtrosExtra"), abre = extra.hidden;
    extra.hidden = !abre; this.setAttribute("aria-expanded", abre); this.classList.toggle("on", abre);
  });

  function limpar() {
    form.reset(); form.elements.ordem.value = ""; estagio = ""; grupos = { vagas: "" }; difsOn = {};
    $$(".chips button:not(.aba)").forEach(function (x) { x.classList.remove("on"); x.removeAttribute("aria-pressed"); });
    marcaAbas(); render();
  }
  form.addEventListener("change", render);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  var esperaBusca = null;
  form.elements.q.addEventListener("input", function () { clearTimeout(esperaBusca); esperaBusca = setTimeout(render, 160); });
  form.elements.preco.addEventListener("input", render);
  form.elements.ordem.addEventListener("change", render);
  $("#limpar").addEventListener("click", limpar);
  $("#limpar2").addEventListener("click", limpar);
  $$(".aba").forEach(function (a) { a.addEventListener("click", function () { escolheEstagio(a.dataset.estagio); }); });
  render();

  // ===== Janela de detalhes do imóvel =====
  var modal = $("#modal"), corpo = $("#modalCorpo"), atual = null, slide = 0, tip = 0, ultimoFoco = null;
  var slug = function (t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var favs = function () { try { return JSON.parse(localStorage.getItem("vm-favs") || "[]"); } catch (e) { return []; } };
  var salvaFavs = function (l) { try { localStorage.setItem("vm-favs", JSON.stringify(l)); } catch (e) {} };
  var linkOk = function (u) { return /^https?:\/\//i.test(u || ""); };
  var ROTULOS_SLIDE = ["Fachada", "Living", "Área de lazer", "Quarto", "Varanda"];

  function slidesDe(i, idx) {
    if (i.fotos && i.fotos.length) return i.fotos.map(function (u) { return { url: u }; });
    return ROTULOS_SLIDE.map(function (r, k) { return { rotulo: r, h: (tom(idx) + k * 14) % 360 }; });
  }
  function slideHtml(s, i, ativo) {
    var a = ativo ? " ativo" : "";
    return s.url
      ? '<div class="slide' + a + '" role="img" aria-label="' + esc(i.nome) + '" style="background-image:url(\'' + esc(s.url) + '\')"></div>'
      : '<div class="slide sem' + a + '" style="--h:' + s.h + '"><svg><use href="#skyline"/></svg><span class="slide-rotulo">' + esc(s.rotulo) + ' · imagem ilustrativa</span></div>';
  }

  function desenha() {
    var i = atual, idx = LISTA.indexOf(i), sl = slidesDe(i, idx), t = (i.tipologias || [])[tip];
    var quartos = function (q) { return q === 0 ? "Studio" : q + (q === 1 ? " quarto" : " quartos"); };
    var q = t && t.quartos !== undefined ? t.quartos : i.quartos, v = t && t.vagas !== undefined ? t.vagas : i.vagas, area = (t && t.area) || i.area;
    var ficha = [i.tipo, quartos(q), v ? v + (v === 1 ? " vaga" : " vagas") : "", area].filter(Boolean);
    var fav = favs().indexOf(slug(i.nome)) >= 0;
    var msg = "Olá! Vi o " + i.nome + " (" + i.regiao + ")" + (t ? ", opção " + t.nome : "") + " no site e gostaria de falar com um corretor.";
    var mapa = "https://www.google.com/maps/search/" + encodeURIComponent(i.nome + " " + i.regiao + " " + (S.endereco || ""));
    var pedir = function (o) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Olá! Vi o " + i.nome + " (" + i.regiao + ") no site e gostaria de receber " + o + "."); };
    var docs = [];
    docs.push(linkOk(i.anuncio)
      ? '<a class="mdoc" href="' + esc(i.anuncio) + '" target="_blank" rel="noopener"><b>Ver anúncio</b><span>Abrir página do imóvel ↗</span></a>'
      : '<a class="mdoc pedir" href="' + pedir("o link do anúncio") + '" target="_blank" rel="noopener"><b>Ver anúncio</b><span>Pedir o link pelo WhatsApp ↗</span></a>');
    docs.push(linkOk(i.book)
      ? '<a class="mdoc" href="' + esc(i.book) + '" target="_blank" rel="noopener"><b>Baixar book</b><span>Plantas, acabamentos e lazer ↓</span></a>'
      : '<a class="mdoc pedir" href="' + pedir("o book") + '" target="_blank" rel="noopener"><b>Baixar book</b><span>Pedir o book pelo WhatsApp ↗</span></a>');
    if (linkOk(i.tour)) docs.push('<a class="mdoc" href="' + esc(i.tour) + '" target="_blank" rel="noopener"><b>Tour virtual</b><span>Conhecer por dentro ↗</span></a>');
    docs.push('<a class="mdoc" href="' + mapa + '" target="_blank" rel="noopener"><b>Ver no mapa</b><span>Localização e arredores ↗</span></a>');
    var specs = [["Tipo", i.tipo], ["Quartos", quartos(q)], ["Vagas", v ? String(v) : "—"], ["Área", area], ["Entrega", i.entrega || ROTULO[i.estagio]]]
      .filter(function (x) { return x[1]; })
      .map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("");
    var obra = typeof i.obra === "number"
      ? '<div class="obra"><div class="obra-cab"><span>Andamento da obra</span><b>' + i.obra + '%</b></div><div class="obra-barra" role="progressbar" aria-valuenow="' + i.obra + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + i.obra + '%"></i></div></div>' : "";

    corpo.innerHTML =
      '<div class="galeria" aria-roledescription="carrossel">' +
        '<div class="trilho">' + sl.map(function (s, k) { return slideHtml(s, i, k === slide); }).join("") + '</div>' +
        '<span class="etiqueta ' + i.estagio + '">' + esc(i.destaque || ROTULO[i.estagio]) + '</span>' +
        (sl.length > 1 ? '<button type="button" class="seta ant" data-seta="-1" aria-label="Foto anterior">‹</button><button type="button" class="seta prox" data-seta="1" aria-label="Próxima foto">›</button>' +
          '<div class="pontos">' + sl.map(function (_, k) { return '<button type="button" data-slide="' + k + '" aria-label="Foto ' + (k + 1) + '"' + (k === slide ? ' class="on"' : "") + '></button>'; }).join("") + '</div>' : "") +
      '</div>' +
      '<div class="mdet">' +
        '<p class="regiao">' + esc(i.regiao) + '</p><h3 id="modalTitulo">' + esc(i.nome) + '</h3>' +
        (i.preco ? '<p class="preco"><span>A partir de</span><b>' + esc(i.preco) + '</b><small>Valor ilustrativo. Condições e tabela com um corretor.</small></p>' : "") +
        '<dl class="specs">' + specs + '</dl>' + obra +
        (i.descricao ? '<p class="mrot">Sobre o empreendimento</p><p class="desc">' + esc(i.descricao) + '</p>' : "") +
        (i.tipologias && i.tipologias.length ? '<p class="mrot">Escolha a planta</p><div class="chips tips">' + i.tipologias.map(function (x, k) { return '<button type="button" data-tip="' + k + '"' + (k === tip ? ' class="on"' : "") + '>' + esc(x.nome) + (x.area ? " · " + esc(x.area) : "") + '</button>'; }).join("") + '</div>' : "") +
        (i.diferenciais && i.diferenciais.length ? '<p class="mrot">Diferenciais</p><ul class="difs">' + i.diferenciais.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul>' : "") +
        (i.proximidades && i.proximidades.length ? '<p class="mrot">Perto de você</p><ul class="perto">' + i.proximidades.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + '</ul>' : "") +
        '<div class="macoes">' +
          '<a class="btn btn-claro" target="_blank" rel="noopener" href="https://wa.me/' + S.whatsapp + "?text=" + encodeURIComponent(msg) + '">Falar com um corretor</a>' +
          '<button type="button" class="btn btn-contorno" data-fav aria-pressed="' + fav + '">' + (fav ? "♥ Salvo" : "♡ Salvar") + '</button>' +
          '<button type="button" class="btn btn-contorno" data-share>Compartilhar</button>' +
        '</div>' +
        '<button type="button" class="cad-link" data-cadastrar>Quero receber novidades e condições deste imóvel →</button>' +
        '<p class="mrot">Materiais</p><div class="mdocs">' + docs.join("") + '</div>' +
        '<p class="aviso" id="avisoModal" aria-live="polite"></p>' +
      '</div>';
  }

  function abre(idx, voltaFoco) {
    atual = LISTA[idx]; if (!atual) return;
    slide = 0; tip = 0; ultimoFoco = voltaFoco || null;
    desenha();
    if (modal.showModal) { if (!modal.open) modal.showModal(); } else modal.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    try { history.replaceState(null, "", "#imovel-" + slug(atual.nome)); } catch (e) {}
  }
  function fecha() {
    if (modal.close) { if (modal.open) modal.close(); } else modal.removeAttribute("open");
  }
  modal.addEventListener("close", function () {
    document.body.style.overflow = menu.hidden ? "" : "hidden"; atual = null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  });
  function aviso(t) { var a = $("#avisoModal"); if (a) a.textContent = t; }
  // Troca de foto com transição de cortina: a nova imagem é revelada de um lado ao outro.
  var cortinaFim = null;
  function vaiPara(k) {
    var n = slidesDe(atual, LISTA.indexOf(atual)).length;
    var novoIdx = ((k % n) + n) % n;
    if (novoIdx === slide) return;
    // Sentido: "próxima" revela da direita para a esquerda; "anterior", ao contrário.
    var avanca = k >= n ? true : k < 0 ? false : k > slide;
    if (cortinaFim) cortinaFim();
    var slides = $$(".slide", corpo), velho = slides[slide], novo = slides[novoIdx];
    slide = novoIdx;
    $$(".pontos button", corpo).forEach(function (b, x) { b.classList.toggle("on", x === slide); });
    var movimento = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!movimento || !velho || !novo) {
      slides.forEach(function (el, x) { el.classList.toggle("ativo", x === slide); });
      return;
    }
    novo.classList.add("ativo", "cortina");
    novo.style.transition = "none";
    novo.style.clipPath = avanca ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
    novo.classList.toggle("volta", !avanca);
    void novo.offsetWidth;
    novo.style.transition = "";
    novo.style.clipPath = "inset(0 0 0 0)";
    var feito = false, limite = null;
    cortinaFim = function () {
      if (feito) return;
      feito = true; cortinaFim = null; clearTimeout(limite);
      velho.classList.remove("ativo");
      novo.classList.remove("cortina", "volta"); novo.style.clipPath = ""; novo.style.transition = "";
    };
    limite = setTimeout(cortinaFim, 900);
    novo.addEventListener("transitionend", cortinaFim, { once: true });
  }

  grade.addEventListener("click", function (e) {
    var c = e.target.closest(".cartao"); if (c) abre(Number(c.dataset.i), c);
  });
  modal.addEventListener("click", function (e) {
    if (e.target === modal || e.target.closest("[data-fechar]")) return fecha();
    var b;
    if ((b = e.target.closest("[data-seta]"))) return vaiPara(slide + Number(b.dataset.seta));
    if ((b = e.target.closest("[data-slide]"))) return vaiPara(Number(b.dataset.slide));
    if ((b = e.target.closest("[data-tip]"))) { tip = Number(b.dataset.tip); var s0 = slide; desenha(); slide = s0; return; }
    if (e.target.closest("[data-fav]")) {
      var l = favs(), k = slug(atual.nome), p = l.indexOf(k);
      if (p >= 0) l.splice(p, 1); else l.push(k);
      salvaFavs(l); desenha(); aviso(p >= 0 ? "Removido dos salvos." : "Salvo neste aparelho.");
      if (p < 0) { var bf = $("[data-fav]", corpo); if (bf) bf.classList.add("pop"); }
      return;
    }
    if (e.target.closest("[data-cadastrar]")) {
      var nomeImovel = atual.nome; ultimoFoco = null; fecha();
      if (window.abrirCadastro) window.abrirCadastro(nomeImovel);
      return;
    }
    if (e.target.closest("[data-share]")) {
      var url = location.origin && location.origin !== "null" ? location.origin + location.pathname + "#imovel-" + slug(atual.nome) : location.href;
      if (navigator.share) { navigator.share({ title: atual.nome, text: atual.nome + " · " + atual.regiao, url: url }).catch(function () {}); }
      else if (navigator.clipboard) { navigator.clipboard.writeText(url).then(function () { aviso("Link copiado."); }, function () { aviso(url); }); }
      else aviso(url);
    }
  });
  modal.addEventListener("keydown", function (e) {
    if (!atual) return;
    if (e.key === "ArrowRight") vaiPara(slide + 1);
    if (e.key === "ArrowLeft") vaiPara(slide - 1);
  });
  // Deslizar a foto no celular.
  var x0 = null;
  modal.addEventListener("touchstart", function (e) { x0 = e.target.closest(".galeria") ? e.touches[0].clientX : null; }, { passive: true });
  modal.addEventListener("touchend", function (e) {
    if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) vaiPara(slide + (dx < 0 ? 1 : -1));
  });
  // Link direto para um imóvel (#imovel-nome).
  function abrePorLink() {
    var m = /^#imovel-(.+)$/.exec(location.hash); if (!m) return;
    for (var k = 0; k < LISTA.length; k++) if (slug(LISTA[k].nome) === m[1]) { abre(k); return; }
  }
  abrePorLink();

  // ===== Cadastro opcional (vira lead no CRM; o WhatsApp é só o próximo passo) =====
  var cad = $("#cadForm");
  if (cad) {
    unicos("tipo").forEach(function (t) { cad.elements.tipo.add(new Option(t, t)); });
    unicos("regiao").forEach(function (r) { cad.elements.regiao.add(new Option(r, r)); });
    var cadStatus = $("#cadStatus"), cadOk = $("#cadOk"), cadBtn = $("#cadEnviar"), cadAviso = $("#cadImovelAviso");

    // Quem abriu o cadastro de dentro de um imóvel manda o nome dele junto.
    window.abrirCadastro = function (nomeImovel) {
      cad.elements.imovel.value = nomeImovel || "";
      cadAviso.hidden = !nomeImovel;
      cadAviso.textContent = nomeImovel ? "Você demonstrou interesse em: " + nomeImovel : "";
      $("#cadastro").scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(function () { cad.elements.nome.focus({ preventScroll: true }); }, 450);
    };

    var zapDoCadastro = function (d) {
      var partes = ["Olá! Acabei de me cadastrar no site. Meu nome é " + d.nome + "."];
      if (d.imovel) partes.push("Tenho interesse no " + d.imovel + ".");
      var perfil = [d.tipo, d.regiao, d.quartos && "quartos: " + d.quartos, d.faixa].filter(Boolean).join(" · ");
      if (perfil) partes.push("Procuro: " + perfil + ".");
      return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(partes.join(" "));
    };

    cad.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(cad), d = {};
      ["nome", "telefone", "email", "tipo", "regiao", "quartos", "faixa", "imovel", "mensagem", "website"].forEach(function (k) { d[k] = String(f.get(k) || "").trim(); });
      d.consentimento = cad.elements.consentimento.checked;
      cadStatus.className = "cad-status";
      if (d.nome.length < 2) { cadStatus.textContent = "Informe seu nome."; cad.elements.nome.focus(); return; }
      if (d.telefone.replace(/\D/g, "").length < 10) { cadStatus.textContent = "Informe o telefone com DDD."; cad.elements.telefone.focus(); return; }
      if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) { cadStatus.textContent = "Esse e-mail parece incorreto."; cad.elements.email.focus(); return; }
      if (!d.consentimento) { cadStatus.textContent = "Marque a caixa de concordância para enviar."; return; }

      cadBtn.disabled = true; cadStatus.textContent = "Enviando…";
      var link = zapDoCadastro(d);
      fetch(S.cadastroApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, erro: j.erro }; }); })
        .then(function (res) {
          if (res.ok) {
            cadStatus.textContent = ""; cad.reset(); cad.elements.imovel.value = ""; cadAviso.hidden = true;
            cadOk.hidden = false; $("#cadZap").href = link;
          } else {
            cadStatus.className = "cad-status erro";
            cadStatus.innerHTML = esc(res.erro || "Não foi possível enviar agora.") + ' <a href="' + link + '" target="_blank" rel="noopener">Falar pelo WhatsApp</a>';
          }
        })
        .catch(function () {
          cadStatus.className = "cad-status erro";
          cadStatus.innerHTML = 'Sem conexão com o cadastro agora. <a href="' + link + '" target="_blank" rel="noopener">Falar pelo WhatsApp</a>';
        })
        .then(function () { cadBtn.disabled = false; });
    });
  }

  // Números da vitrine na seção "Quem somos".
  var cont = function (e) { return LISTA.filter(function (i) { return i.estagio === e; }).length; };
  $("#numeros").innerHTML = [["lancamento", "Lançamentos"], ["construcao", "Em construção"], ["pronto", "Prontos para morar"]]
    .map(function (x) { return "<li><b>" + cont(x[0]) + "</b><span>" + x[1] + "</span></li>"; }).join("");

  // Formulário de contato: monta a mensagem e abre o WhatsApp (sem servidor).
  $("#contatoForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(e.target);
    var texto = "Olá! Meu nome é " + d.get("nome") + ".\nAssunto: " + d.get("assunto") + "." +
      (d.get("msg") ? "\nMensagem: " + d.get("msg") : "") + "\nTelefone: " + d.get("fone") + (d.get("email") ? "\nE-mail: " + d.get("email") : "");
    window.open("https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  });

  // Cadastro de novidades: sem servidor, manda o e-mail pelo WhatsApp da equipe.
  $("#newsForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var email = new FormData(e.target).get("email");
    window.open("https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Olá! Quero receber novidades e lançamentos. Meu e-mail: " + email), "_blank", "noopener");
    e.target.reset();
  });
})();
