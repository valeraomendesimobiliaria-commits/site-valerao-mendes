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
  var crm = $("[data-crm]"); if (crm) crm.href = S.crm;
  $("#ano").textContent = new Date().getFullYear();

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
  $$("a", menu).forEach(function (a) {
    a.addEventListener("click", function () {
      menuAbre(false);
      if (a.dataset.estagio) escolheEstagio(a.dataset.estagio);
    });
  });

  // Filtros.
  var form = $("#filtros"), grade = $("#grade"), vazio = $("#vazio"), contagem = $("#contagem");
  var estagio = "", grupos = { quartos: "", vagas: "" };
  var unicos = function (campo) { return LISTA.map(function (i) { return i[campo]; }).filter(function (v, k, a) { return v && a.indexOf(v) === k; }).sort(); };
  unicos("tipo").forEach(function (t) { form.tipo.add(new Option(t, t)); });
  unicos("regiao").forEach(function (r) { form.regiao.add(new Option(r, r)); });

  var ROTULO = { lancamento: "Lançamento", construcao: "Em construção", pronto: "Pronto para morar" };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function cartao(i) {
    var quartos = i.quartos === 0 ? "Studio" : i.quartos + (i.quartos === 1 ? " quarto" : " quartos");
    var ficha = [i.tipo, quartos, i.vagas ? i.vagas + (i.vagas === 1 ? " vaga" : " vagas") : "", i.area].filter(Boolean).join(" · ");
    var msg = "Olá! Vi o " + i.nome + " (" + i.regiao + ") no site e gostaria de mais informações.";
    var fundo = i.foto
      ? '<div class="cartao-fundo" role="img" aria-label="' + esc(i.nome) + '" style="background-image:url(\'' + esc(i.foto) + '\')"></div>'
      : '<div class="cartao-fundo sem" aria-hidden="true"><svg><use href="#skyline"/></svg></div>';
    return '<a class="cartao" target="_blank" rel="noopener" href="https://wa.me/' + S.whatsapp + "?text=" + encodeURIComponent(msg) + '">' + fundo +
      '<span class="etiqueta ' + i.estagio + '">' + esc(i.destaque || ROTULO[i.estagio]) + '</span>' +
      '<div class="cartao-info"><p class="regiao">' + esc(i.regiao) + '</p><h3>' + esc(i.nome) + '</h3>' +
      '<p class="ficha">' + esc(ficha) + '</p><span class="cartao-cta">Quero saber mais →</span></div></a>';
  }

  function render() {
    var f = { tipo: form.tipo.value, regiao: form.regiao.value };
    var itens = LISTA.filter(function (i) {
      if (estagio && i.estagio !== estagio) return false;
      if (f.tipo && i.tipo !== f.tipo) return false;
      if (f.regiao && i.regiao !== f.regiao) return false;
      if (grupos.vagas && (i.vagas || 0) < Number(grupos.vagas)) return false;
      if (grupos.quartos !== "") {
        var q = Number(grupos.quartos);
        if (q === 4 ? i.quartos < 4 : i.quartos !== q) return false;
      }
      return true;
    });
    grade.innerHTML = itens.map(cartao).join("");
    vazio.hidden = itens.length > 0;
    contagem.textContent = itens.length + (itens.length === 1 ? " imóvel encontrado" : " imóveis encontrados");
  }

  function marcaAbas() {
    $$(".aba").forEach(function (b) { var on = b.dataset.estagio === estagio; b.classList.toggle("ativa", on); b.setAttribute("aria-selected", on); });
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

  function limpar() {
    form.reset(); estagio = ""; grupos = { quartos: "", vagas: "" };
    $$(".chips button").forEach(function (x) { x.classList.remove("on"); });
    marcaAbas(); render();
  }
  form.addEventListener("change", render);
  $("#limpar").addEventListener("click", limpar);
  $("#limpar2").addEventListener("click", limpar);
  $$(".aba").forEach(function (a) { a.addEventListener("click", function () { escolheEstagio(a.dataset.estagio); }); });
  render();

  // Formulário de contato: monta a mensagem e abre o WhatsApp (sem servidor).
  $("#contatoForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(e.target);
    var texto = "Olá! Meu nome é " + d.get("nome") + ".\nAssunto: " + d.get("assunto") + "." +
      (d.get("msg") ? "\nMensagem: " + d.get("msg") : "") + "\nMeu WhatsApp: " + d.get("fone");
    window.open("https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
  });
})();
