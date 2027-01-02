import type { Rank } from "@/eden/canon";
import { starById, type StarId } from "@/eden/constellations";
import { rankFromExposure } from "@/eden/progression";

export interface QOption {
  text: string;
  exposure: 0 | 1 | 2 | 3;
  star: StarId;
}

export interface Question {
  prompt: string;
  options: [QOption, QOption, QOption, QOption];
}

export const QUESTIONS: Question[] = [
  {
    prompt: "Algo se move no escuro, antes de você saber o nome. O que o corpo faz?",
    options: [
      { text: "Avança. O desconhecido só cede espaço quando é visto.", exposure: 3, star: "circo" },
      { text: "Fica onde a luz pega. Se houver olho, que veja você.", exposure: 2, star: "brasa" },
      { text: "Mede a distância e só entra se a volta existir.", exposure: 1, star: "casa" },
      { text: "Põe alguém atrás de você e segura a linha.", exposure: 2, star: "luz" },
    ],
  },
  {
    prompt: "O grupo deve um preço. A conta chegou no seu nome.",
    options: [
      { text: "Divide, mesmo que a sua parte seja a maior.", exposure: 2, star: "cinza" },
      { text: "Recusa. Dívida de grupo não pode te diminuir.", exposure: 1, star: "brasa" },
      { text: "Negocia o limite antes de encostar na moeda.", exposure: 2, star: "casa" },
      { text: "Fica na porta até todo mundo sair.", exposure: 3, star: "luz" },
    ],
  },
  {
    prompt: "A dor chega no meio do trabalho. Ninguém viu ainda.",
    options: [
      { text: "Continua até o fim. Parar estraga o espetáculo e o corte.", exposure: 3, star: "circo" },
      { text: "Avisa e pede que segurem o seu lado.", exposure: 2, star: "cinza" },
      { text: "Muda de rota sem alarde. Dor é número, não plateia.", exposure: 1, star: "casa" },
      { text: "Senta. Corpo avisando não é fraqueza, é medida.", exposure: 0, star: "luz" },
    ],
  },
  {
    prompt: "Alguém com autoridade dá uma ordem que não cabe no que você está vendo.",
    options: [
      { text: "Cumpre. A cadeia existe para o fim não chegar cedo.", exposure: 0, star: "luz" },
      { text: "Pergunta uma vez. Se a resposta for oca, faz do seu jeito.", exposure: 2, star: "circo" },
      { text: "Anota o erro e espera a prova antes de falar.", exposure: 1, star: "casa" },
      { text: "Desobedece em silêncio e cobre quem iria pagar.", exposure: 3, star: "cinza" },
    ],
  },
  {
    prompt: "Um animal encurralado olha para você. Não é gente. Também não é vazio.",
    options: [
      { text: "Mata limpo, se for caça. Hesitar estraga a mão.", exposure: 2, star: "circo" },
      { text: "Segura o olhar. Que ele saiba quem chegou.", exposure: 2, star: "brasa" },
      { text: "Observa o que ele teme. O medo é a aposta.", exposure: 1, star: "casa" },
      { text: "Abre caminho e deixa passar.", exposure: 0, star: "cinza" },
    ],
  },
  {
    prompt: "Há glória fácil numa história que não é bem a verdade.",
    options: [
      { text: "Conta a versão que faz o salão calar.", exposure: 1, star: "brasa" },
      { text: "Conta com o gesto largo. A verdade cabe no espetáculo.", exposure: 2, star: "circo" },
      { text: "Não conta. Quem precisava saber já viu, e o resto é risco.", exposure: 0, star: "casa" },
      { text: "Entrega o crédito a quem sangrou mais.", exposure: 3, star: "cinza" },
    ],
  },
  {
    prompt: "Quem está ao seu lado é mais lento. O chão não espera.",
    options: [
      { text: "Segue. Cada um carrega a própria perna.", exposure: 1, star: "circo" },
      { text: "Marca outro caminho, mais longo, mais seguro.", exposure: 2, star: "casa" },
      { text: "Carrega o que der e não transforma isso em discurso.", exposure: 3, star: "cinza" },
      { text: "Para o grupo. Ninguém atravessa até o último passar.", exposure: 2, star: "luz" },
    ],
  },
  {
    prompt: "Patronus na mesa. Mais do que você já teve. O trabalho é sujo, mas legal.",
    options: [
      { text: "Aceita. Moeda é ferramenta, e ferramenta não tem honra.", exposure: 1, star: "casa" },
      { text: "Recusa. Preço alto cheira a quem quer te dever o nome.", exposure: 2, star: "brasa" },
      { text: "Aceita e separa uma parte para quem não foi chamado.", exposure: 3, star: "cinza" },
      { text: "Negocia o limite antes de encostar na moeda.", exposure: 2, star: "luz" },
    ],
  },
  {
    prompt: "Uma regra da Torre não cabe no que está acontecendo na sua frente.",
    options: [
      { text: "A regra fica. Você se adapta e espera o fim dela.", exposure: 0, star: "luz" },
      { text: "Quebra a regra e assume o custo sozinho, à vista.", exposure: 3, star: "circo" },
      { text: "Procura a brecha escrita. Sempre há uma.", exposure: 2, star: "casa" },
      { text: "Segura a regra para os outros e se expõe no lugar deles.", exposure: 3, star: "cinza" },
    ],
  },
  {
    prompt: "A Torre chama antes da idade, antes do plano, antes de você estar pronto.",
    options: [
      { text: "Não atende. Pronto é uma porta, não um capricho.", exposure: 0, star: "luz" },
      { text: "Atende. Se for cedo, que seja inesquecível.", exposure: 3, star: "brasa" },
      { text: "Atende. Esperar também dói, e a plateia já está sentada.", exposure: 3, star: "circo" },
      { text: "Atende só até onde consegue voltar.", exposure: 2, star: "casa" },
    ],
  },
];

export function quizResult(answers: number[]): {
  exposure: number;
  rank: Rank;
  starId: StarId;
  className: string;
  skillId: string;
  lean: string;
} {
  const tally: Record<StarId, number> = { brasa: 0, circo: 0, casa: 0, luz: 0, cinza: 0 };
  let exposure = 0;
  answers.forEach((choice, i) => {
    const option = QUESTIONS[i]?.options[choice];
    if (!option) return;
    exposure += option.exposure;
    tally[option.star] += 1;
  });
  const starId = (Object.entries(tally) as [StarId, number][]).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "circo";
  const star = starById(starId);
  return {
    exposure,
    rank: rankFromExposure(exposure),
    starId,
    className: star.className,
    skillId: star.skillId,
    lean: star.lean,
  };
}

export const SKILL_CYCLE = ["flanco", "guarda", "marca", "mao", "sorte"] as const;
