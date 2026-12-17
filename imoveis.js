/*
 * Vitrine de imóveis. Cada item é um cartão no site.
 * ESTES SÃO EXEMPLOS: troque pelos imóveis reais (ou me peça pra ligar no CRM depois).
 *
 * estagio: "lancamento" | "construcao" | "pronto"
 * tipo:    "Apartamento" | "Flat / Studio" | "Sala comercial" | "Casa"
 * quartos: número (0 = studio). vagas: número.
 * foto:    caminho da imagem (ex.: "assets/fotos/aurum.jpg"). Vazio = cartão com desenho.
 */
window.IMOVEIS = [
  { nome: "Residencial Exemplo Um", regiao: "Boa Viagem", estagio: "lancamento", tipo: "Apartamento", quartos: 3, vagas: 2, area: "85 a 98 m²", destaque: "Lançamento", foto: "" },
  { nome: "Residencial Exemplo Dois", regiao: "Piedade", estagio: "construcao", tipo: "Flat / Studio", quartos: 0, vagas: 1, area: "21 a 28 m²", destaque: "Obras em andamento", foto: "" },
  { nome: "Residencial Exemplo Três", regiao: "Imbiribeira", estagio: "pronto", tipo: "Apartamento", quartos: 2, vagas: 1, area: "51 m²", destaque: "Pronto para morar", foto: "" },
  { nome: "Residencial Exemplo Quatro", regiao: "Tamandaré", estagio: "construcao", tipo: "Flat / Studio", quartos: 1, vagas: 1, area: "26 a 34 m²", destaque: "Entrega prevista", foto: "" },
  { nome: "Residencial Exemplo Cinco", regiao: "Casa Forte", estagio: "lancamento", tipo: "Apartamento", quartos: 4, vagas: 3, area: "103 a 136 m²", destaque: "Lançamento", foto: "" },
  { nome: "Empresarial Exemplo", regiao: "Imbiribeira", estagio: "pronto", tipo: "Sala comercial", quartos: 0, vagas: 1, area: "70 m²", destaque: "Pronto", foto: "" },
  { nome: "Residencial Exemplo Seis", regiao: "Porto de Galinhas", estagio: "lancamento", tipo: "Flat / Studio", quartos: 2, vagas: 1, area: "23 a 65 m²", destaque: "Lançamento", foto: "" },
  { nome: "Residencial Exemplo Sete", regiao: "Candeias", estagio: "construcao", tipo: "Apartamento", quartos: 2, vagas: 1, area: "30 a 47 m²", destaque: "Obras em andamento", foto: "" },
  { nome: "Casa Exemplo", regiao: "Boa Viagem", estagio: "pronto", tipo: "Casa", quartos: 4, vagas: 3, area: "180 m²", destaque: "Pronta", foto: "" },
  { nome: "Residencial Fantasma Oito", regiao: "Boa Viagem", estagio: "lancamento", tipo: "Apartamento", quartos: 4, vagas: 2, area: "120 a 140 m²", destaque: "Lançamento", foto: "" },
  { nome: "Residencial Fantasma Nove", regiao: "Piedade", estagio: "pronto", tipo: "Apartamento", quartos: 3, vagas: 2, area: "78 a 84 m²", destaque: "Pronto para morar", foto: "" },
  { nome: "Residencial Fantasma Dez", regiao: "Candeias", estagio: "lancamento", tipo: "Apartamento", quartos: 1, vagas: 1, area: "30 a 46 m²", destaque: "Lançamento", foto: "" },
  { nome: "Empresarial Fantasma", regiao: "Boa Viagem", estagio: "construcao", tipo: "Sala comercial", quartos: 0, vagas: 2, area: "35 a 80 m²", destaque: "Obras em andamento", foto: "" },
];
