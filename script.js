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

  // Menu no celular.
  var btn = $("#menuBtn"), nav = $("#nav");
  btn.addEventListener("click", function () {
    var aberto = nav.classList.toggle("aberto");
    btn.setAttribute("aria-expanded", aberto);
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("aberto"); btn.setAttribute("aria-expanded", false); }); });

  // Filtros.
  var form = $("#filtros"), grade = $("#grade"), vazio = $("#vazio"), contagem = $("#contagem");
  var estagio = "";
  var unicos = function (campo) { return LISTA.map(function (i) { return i[campo]; }).filter(function (v, k, a) { return v && a.indexOf(v) === k; }).sort(); };
  unicos("tipo").forEach(function (t) { form.tipo.add(new Option(t, t)); });
  unicos("regiao").forEach(function (r) { form.regiao.add(new Option(r, r)); });

  var ROTULO = { lancamento: "Lançamento", construcao: "Em construção", pronto: "Pronto para morar" };
  var ICONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function cartao(i) {
    var quartos = i.quartos === 0 ? "Studio" : i.quartos + (i.quartos === 1 ? " quarto" : " quartos");
    var msg = "Olá! Vi o " + i.nome + " (" + i.regiao + ") no site e gostaria de mais informações.";
    var foto = i.foto
      ? '<div class="foto" role="img" aria-label="' + esc(i.nome) + '" style="background-image:url(\'' + esc(i.foto) + '\')">'
      : '<div class="foto sem" aria-hidden="true">' + ICONE;
    return '<article class="cartao">' + foto +
      '<span class="etiqueta ' + i.estagio + '">' + esc(i.destaque || ROTULO[i.estagio]) + '</span></div>' +
      '<div class="corpo"><p class="regiao">' + esc(i.regiao) + '</p><h3>' + esc(i.nome) + '</h3>' +
      '<ul class="fichas"><li>' + esc(i.tipo) + '</li><li>' + quartos + '</li>' +
      (i.vagas ? '<li>' + i.vagas + (i.vagas === 1 ? " vaga" : " vagas") + '</li>' : "") +
      (i.area ? '<li>' + esc(i.area) + '</li>' : "") + '</ul>' +
      '<a class="btn btn-contorno" target="_blank" rel="noopener" href="https://wa.me/' + S.whatsapp + "?text=" + encodeURIComponent(msg) + '">Quero saber mais</a></div></article>';
  }

  function render() {
    var f = { tipo: form.tipo.value, quartos: form.quartos.value, vagas: form.vagas.value, regiao: form.regiao.value };
    var itens = LISTA.filter(function (i) {
      if (estagio && i.estagio !== estagio) return false;
      if (f.tipo && i.tipo !== f.tipo) return false;
      if (f.regiao && i.regiao !== f.regiao) return false;
      if (f.vagas && (i.vagas || 0) < Number(f.vagas)) return false;
      if (f.quartos !== "") {
        var q = Number(f.quartos);
        if (q === 4 ? i.quartos < 4 : i.quartos !== q) return false;
      }
      return true;
    });
    grade.innerHTML = itens.map(cartao).join("");
    vazio.hidden = itens.length > 0;
    contagem.textContent = itens.length + (itens.length === 1 ? " imóvel encontrado" : " imóveis encontrados");
  }

  function limpar() {
    form.reset(); estagio = "";
    $$(".aba").forEach(function (a) { var on = a.dataset.estagio === ""; a.classList.toggle("ativa", on); a.setAttribute("aria-selected", on); });
    render();
  }
  form.addEventListener("change", render);
  $("#limpar").addEventListener("click", limpar);
  $("#limpar2").addEventListener("click", limpar);
  $$(".aba").forEach(function (a) {
    a.addEventListener("click", function () {
      estagio = a.dataset.estagio;
      $$(".aba").forEach(function (b) { var on = b === a; b.classList.toggle("ativa", on); b.setAttribute("aria-selected", on); });
      render();
    });
  });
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
