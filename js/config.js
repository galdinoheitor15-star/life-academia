/* Dados que a academia pode trocar sem mexer no resto do site. */
window.LIFE = {
  whatsapp: "5581989632171",

  /* Mensalidades. Escreva o valor entre aspas, por exemplo: "R$ 199,90".
     Enquanto estiver vazio, o site mostra "Valor com a recepção". */
  precos: {
    life: "",
    plus: ""
  },

  /* Nomes da equipe. Preencha nome e área para a legenda aparecer na foto. */
  equipe: {
    eq1: { nome: "", area: "" },
    eq2: { nome: "", area: "" },
    eq4: { nome: "Beto Medeiros", area: "Ginástica localizada" },
    eq5: { nome: "", area: "" },
    eq6: { nome: "", area: "" }
  },

  /* Horário por dia da semana: 0 = domingo ... 6 = sábado. */
  horarios: {
    0: ["08:00", "12:00"],
    1: ["05:00", "22:00"],
    2: ["05:00", "22:00"],
    3: ["05:00", "22:00"],
    4: ["05:00", "22:00"],
    5: ["05:00", "22:00"],
    6: ["08:00", "14:00"]
  },

  /* Datas especiais. Use null para dia fechado e "confirmar" quando o
     horário ainda não foi definido (o site pede para confirmar no WhatsApp). */
  excecoes: {
    "2026-12-31": ["08:00", "14:00"],
    "2027-01-01": "confirmar"
  }
};
