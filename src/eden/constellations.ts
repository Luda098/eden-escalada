import type { PatronMotive } from "@/eden/canon";

export type StarId = "brasa" | "circo" | "casa" | "luz" | "cinza";

export interface Star {
  id: StarId;
  name: string;
  motive: PatronMotive | null;
  personality: string;
  voice: string;
  skillId: string;
  className: string;
  lean: string;
}

export const STARS: Star[] = [
  {
    id: "brasa",
    name: "Brasa Alta",
    motive: "status",
    personality: "Quer ser vista. O orgulho não é vaidade vazia: é o corpo ocupando o lugar até o salão calar.",
    voice: "Eu não abençoo quem se esconde. Deixo uma marca, e o campo aprende o seu nome.",
    skillId: "marca",
    className: "Presença",
    lean: "presenca",
  },
  {
    id: "circo",
    name: "Circo Sem Fim",
    motive: "entretenimento",
    personality: "A escalada é espetáculo. Ousadia, improviso, o golpe que a plateia não espera.",
    voice: "Entra no claro. Se for bonito e doer, eu fico.",
    skillId: "flanco",
    className: "Caçador",
    lean: "caca",
  },
  {
    id: "casa",
    name: "Casa da Aposta",
    motive: "aposta",
    personality: "Sangue-frio. Mede o risco, aceita perder uma mão para ganhar a outra.",
    voice: "Eu não prometo o golpe. Prometo que ele pode sair fundo demais.",
    skillId: "sorte",
    className: "Apostador",
    lean: "rastreio",
  },
  {
    id: "luz",
    name: "Última Luz",
    motive: "fim",
    personality: "Espera o fim sem pressa. Paciência, guarda, o corpo que não abre a linha.",
    voice: "Quem fica de pé quando o resto acaba é meu.",
    skillId: "guarda",
    className: "Contenção",
    lean: "contencao",
  },
  {
    id: "cinza",
    name: "Mão de Cinza",
    motive: null,
    personality: "Sustenta o grupo. Não busca plateia. Segura o que ia cair e não transforma isso em discurso.",
    voice: "A bênção é a mão que devolve o fôlego. O resto é barulho.",
    skillId: "mao",
    className: "Suporte de campo",
    lean: "suporte",
  },
];

export function starById(id: string | null | undefined): Star {
  return STARS.find((s) => s.id === id) ?? STARS[1];
}
