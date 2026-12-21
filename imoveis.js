/*
 * Vitrine de imóveis. Cada item é um cartão no site.
 * ESTES SÃO EXEMPLOS: troque pelos imóveis reais (ou me peça pra ligar no CRM depois).
 *
 * estagio: "lancamento" | "construcao" | "pronto"
 * tipo:    "Apartamento" | "Flat / Studio" | "Sala comercial" | "Casa"
 * quartos: número (0 = studio). vagas: número.
 * foto:    caminho da imagem do cartão (ex.: "assets/fotos/aurum.jpg"). Vazio = cartão com desenho.
 *
 * Campos opcionais (aparecem na janela que abre ao clicar no imóvel; o que ficar vazio some):
 * fotos:        lista de imagens da galeria. Ex.: ["assets/fotos/aurum-1.jpg", "assets/fotos/aurum-2.jpg"]
 * descricao:    texto de apresentação.
 * diferenciais: lista curta. Ex.: ["Piscina", "Academia"]
 * tipologias:   plantas/opções. Ex.: [{ nome: "2 quartos", area: "54 m²", quartos: 2, vagas: 1 }]
 * entrega:      texto livre. Ex.: "Dez/2028"
 * anuncio:      link do anúncio real (Canal Pro, portal do construtor etc.).
 * book:         link do book/PDF. Pode ser arquivo em assets/books/.
 * tour:         link do tour virtual ou vídeo.
 */
window.IMOVEIS = [
  { nome: "Residencial Exemplo Um", regiao: "Boa Viagem", estagio: "lancamento", tipo: "Apartamento", quartos: 3, vagas: 2, area: "85 a 98 m²", destaque: "Lançamento", foto: "assets/fotos/residencial-exemplo-um-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-um-fachada.svg", "assets/fotos/residencial-exemplo-um-lazer.svg", "assets/fotos/residencial-exemplo-um-sala.svg"],
    descricao: "Texto de exemplo: apartamentos amplos a poucos passos da praia, com varanda gourmet e vista livre. Troque por a apresentação real do empreendimento.",
    diferenciais: ["Piscina", "Academia", "Salão de festas", "Varanda gourmet", "Playground", "Segurança 24h"],
    tipologias: [{ nome: "3 quartos", area: "85 m²", quartos: 3, vagas: 2 }, { nome: "3 quartos + gabinete", area: "98 m²", quartos: 3, vagas: 2 }],
    entrega: "Previsão de exemplo: 2029", anuncio: "https://example.com/anuncio", book: "https://example.com/book.pdf", tour: "https://example.com/tour" },
  { nome: "Residencial Exemplo Dois", regiao: "Piedade", estagio: "construcao", tipo: "Flat / Studio", quartos: 0, vagas: 1, area: "21 a 28 m²", destaque: "Obras em andamento", foto: "assets/fotos/residencial-exemplo-dois-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-dois-fachada.svg", "assets/fotos/residencial-exemplo-dois-lazer.svg", "assets/fotos/residencial-exemplo-dois-sala.svg"],
    descricao: "Texto de exemplo: studios compactos e bem planejados, ótimos para morar ou investir, perto de comércio e transporte.",
    diferenciais: ["Rooftop", "Coworking", "Lavanderia", "Bicicletário"],
    tipologias: [{ nome: "Studio", area: "21 m²", quartos: 0, vagas: 1 }, { nome: "Studio plus", area: "28 m²", quartos: 0, vagas: 1 }],
    entrega: "Previsão de exemplo: 2027", anuncio: "https://example.com/anuncio" },
  { nome: "Residencial Exemplo Três", regiao: "Imbiribeira", estagio: "pronto", tipo: "Apartamento", quartos: 2, vagas: 1, area: "51 m²", destaque: "Pronto para morar", foto: "assets/fotos/residencial-exemplo-tres-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-tres-fachada.svg", "assets/fotos/residencial-exemplo-tres-lazer.svg", "assets/fotos/residencial-exemplo-tres-sala.svg"],
    descricao: "Texto de exemplo: apartamento pronto para mudar, com lazer completo e ótima localização.",
    diferenciais: ["Piscina", "Churrasqueira", "Portaria 24h"], entrega: "Pronto para morar", book: "https://example.com/book.pdf" },
  { nome: "Residencial Exemplo Quatro", regiao: "Tamandaré", estagio: "construcao", tipo: "Flat / Studio", quartos: 1, vagas: 1, area: "26 a 34 m²", destaque: "Entrega prevista", foto: "assets/fotos/residencial-exemplo-quatro-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-quatro-fachada.svg", "assets/fotos/residencial-exemplo-quatro-lazer.svg", "assets/fotos/residencial-exemplo-quatro-sala.svg"] },
  { nome: "Residencial Exemplo Cinco", regiao: "Casa Forte", estagio: "lancamento", tipo: "Apartamento", quartos: 4, vagas: 3, area: "103 a 136 m²", destaque: "Lançamento", foto: "assets/fotos/residencial-exemplo-cinco-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-cinco-fachada.svg", "assets/fotos/residencial-exemplo-cinco-lazer.svg", "assets/fotos/residencial-exemplo-cinco-sala.svg"] },
  { nome: "Empresarial Exemplo", regiao: "Imbiribeira", estagio: "pronto", tipo: "Sala comercial", quartos: 0, vagas: 1, area: "70 m²", destaque: "Pronto", foto: "assets/fotos/empresarial-exemplo-fachada.svg", fotos: ["assets/fotos/empresarial-exemplo-fachada.svg", "assets/fotos/empresarial-exemplo-lazer.svg", "assets/fotos/empresarial-exemplo-sala.svg"] },
  { nome: "Residencial Exemplo Seis", regiao: "Porto de Galinhas", estagio: "lancamento", tipo: "Flat / Studio", quartos: 2, vagas: 1, area: "23 a 65 m²", destaque: "Lançamento", foto: "assets/fotos/residencial-exemplo-seis-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-seis-fachada.svg", "assets/fotos/residencial-exemplo-seis-lazer.svg", "assets/fotos/residencial-exemplo-seis-sala.svg"] },
  { nome: "Residencial Exemplo Sete", regiao: "Candeias", estagio: "construcao", tipo: "Apartamento", quartos: 2, vagas: 1, area: "30 a 47 m²", destaque: "Obras em andamento", foto: "assets/fotos/residencial-exemplo-sete-fachada.svg", fotos: ["assets/fotos/residencial-exemplo-sete-fachada.svg", "assets/fotos/residencial-exemplo-sete-lazer.svg", "assets/fotos/residencial-exemplo-sete-sala.svg"] },
  { nome: "Casa Exemplo", regiao: "Boa Viagem", estagio: "pronto", tipo: "Casa", quartos: 4, vagas: 3, area: "180 m²", destaque: "Pronta", foto: "assets/fotos/casa-exemplo-fachada.svg", fotos: ["assets/fotos/casa-exemplo-fachada.svg", "assets/fotos/casa-exemplo-lazer.svg", "assets/fotos/casa-exemplo-sala.svg"] },
  { nome: "Residencial Fantasma Oito", regiao: "Boa Viagem", estagio: "lancamento", tipo: "Apartamento", quartos: 4, vagas: 2, area: "120 a 140 m²", destaque: "Lançamento", foto: "assets/fotos/residencial-fantasma-oito-fachada.svg", fotos: ["assets/fotos/residencial-fantasma-oito-fachada.svg", "assets/fotos/residencial-fantasma-oito-lazer.svg", "assets/fotos/residencial-fantasma-oito-sala.svg"] },
  { nome: "Residencial Fantasma Nove", regiao: "Piedade", estagio: "pronto", tipo: "Apartamento", quartos: 3, vagas: 2, area: "78 a 84 m²", destaque: "Pronto para morar", foto: "assets/fotos/residencial-fantasma-nove-fachada.svg", fotos: ["assets/fotos/residencial-fantasma-nove-fachada.svg", "assets/fotos/residencial-fantasma-nove-lazer.svg", "assets/fotos/residencial-fantasma-nove-sala.svg"] },
  { nome: "Residencial Fantasma Dez", regiao: "Candeias", estagio: "lancamento", tipo: "Apartamento", quartos: 1, vagas: 1, area: "30 a 46 m²", destaque: "Lançamento", foto: "assets/fotos/residencial-fantasma-dez-fachada.svg", fotos: ["assets/fotos/residencial-fantasma-dez-fachada.svg", "assets/fotos/residencial-fantasma-dez-lazer.svg", "assets/fotos/residencial-fantasma-dez-sala.svg"] },
  { nome: "Empresarial Fantasma", regiao: "Boa Viagem", estagio: "construcao", tipo: "Sala comercial", quartos: 0, vagas: 2, area: "35 a 80 m²", destaque: "Obras em andamento", foto: "assets/fotos/empresarial-fantasma-fachada.svg", fotos: ["assets/fotos/empresarial-fantasma-fachada.svg", "assets/fotos/empresarial-fantasma-lazer.svg", "assets/fotos/empresarial-fantasma-sala.svg"] },
];
