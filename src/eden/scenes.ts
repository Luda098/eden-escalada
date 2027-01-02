import {
  bandFor,
  motiveForFloor,
  motiveLabel,
  type Climber,
} from "@/eden/canon";

export interface Choice {
  id: string;
  label: string;
  hint: string;
  completes: boolean;
  exposure: number;
  strain: number;
  integrity: number;
  adversity: boolean;
  relic?: { name: string; note: string };
  offerPatron?: boolean;
  attention?: "observada" | "dialogo";
  log: string;
}

export interface Scene {
  floor: number;
  kicker: string;
  title: string;
  body: string;
  system?: string;
  choices: Choice[];
}

const RELICS: Record<string, string[]> = {
  tutorial: ["Lasca de sinal", "Fio de marcação", "Página que não aceita tinta"],
  reinos: ["Selo de fronteira", "Carta de salvo-conduto", "Estandarte sem casa"],
  extintos: ["Osso de mundo", "Cinza que não esfria", "Mapa de um céu apagado"],
  simulacao: ["Fragmento de ensaio", "Máscara de plateia", "Roteiro rasgado"],
  corpo: ["Costela reconstruída", "Dente que não era seu", "Pele de antes"],
  portao: ["Lasca do portão"],
  reconstruidas: ["Estilhaço incompleto", "Nome pela metade", "Luz que não fecha"],
  menores: ["Pedra de nome menor", "Fio de aposta", "Bilhete de plateia"],
  maiores: ["Peso recusado", "Margem da plausibilidade"],
};

function fill(template: string, floor: number, c: Climber): string {
  return template
    .replaceAll("{f}", String(floor))
    .replaceAll("{nome}", c.name)
    .replaceAll("{portao}", c.gate)
    .replaceAll("{classe}", c.className);
}

function relicFor(floor: number): { name: string; note: string } | undefined {
  if (floor % 4 !== 0) return undefined;
  const band = bandFor(floor);
  const names = RELICS[band.id] ?? ["Objeto sem preço"];
  const name = names[Math.floor(floor / 4) % names.length] ?? names[0];
  return {
    name,
    note: `Saiu do andar ${floor}, na faixa ${band.name}. Não tem preço. Só muda de mão em contato direto.`,
  };
}

function calm(floor: number, log: string, extra?: Partial<Choice>): Choice {
  return {
    id: `${floor}:calm`,
    label: extra?.label ?? "Atravessar sem se expor",
    hint: extra?.hint ?? "A Torre anota pouco. O rank não se mexe sem adversidade.",
    completes: extra?.completes ?? true,
    exposure: extra?.exposure ?? 1,
    strain: 0,
    integrity: extra?.integrity ?? 0,
    adversity: false,
    relic: extra?.relic,
    offerPatron: extra?.offerPatron,
    attention: extra?.attention,
    log,
  };
}

function hard(floor: number, log: string, extra?: Partial<Choice>): Choice {
  return {
    id: `${floor}:hard`,
    label: extra?.label ?? "Encarar o que o andar exige",
    hint: extra?.hint ?? "Adversidade fica no registro. É assim que a letra cede — não por destino.",
    completes: extra?.completes ?? true,
    exposure: extra?.exposure ?? 2,
    strain: extra?.strain ?? 0,
    integrity: extra?.integrity ?? -3,
    adversity: true,
    relic: extra?.relic ?? relicFor(floor),
    offerPatron: extra?.offerPatron,
    attention: extra?.attention,
    log,
  };
}

const COPY: Record<string, { titles: string[]; bodies: string[] }> = {
  tutorial: {
    titles: ["Corredor sem eco", "Marca no chão", "Sala que repete", "A segunda porta"],
    bodies: [
      "O andar {f} ainda ensina. {nome}, classe {classe}, entrou por {portao} e caiu no mesmo corredor que qualquer outro país.",
      "Não há mapa. Há um gesto que a Torre quer de volta: olhar, nomear, seguir. O andar {f} insiste até o corpo decorar.",
      "Alguém já passou aqui. O habitat ainda não existe — este andar não foi seu. As marcas são de outro escalador, ou de você num ciclo que o relógio de fora não mede igual.",
    ],
  },
  reinos: {
    titles: ["Corte sem rei", "Fronteira com bandeira", "Lei escrita na pedra", "Sala do tributo"],
    bodies: [
      "O andar {f} tem reino. Estandarte, guarda que não pisca, um trono que não pergunta de que portão você veio. A dimensão é uma só.",
      "A fronteira cobra um nome. {nome} serve. A classe {classe} eles não entendem, mas entendem hierarquia.",
      "Há gente aqui, ou o que sobrou de um rito de gente. Não são os não-despertos do lado de fora. São o reino.",
    ],
  },
  extintos: {
    titles: ["Céu apagado", "Cidade de osso", "Mar sem maré", "Arquivo de um fim"],
    bodies: [
      "O andar {f} acabou antes de você chegar. O mundo extinto continua de pé por teimosia. Cinza, osso, uma praça sem idioma.",
      "Nada aqui pede aliança. O extinto não negocia. Só ocupa o chão e espera que você prove que ainda está vivo.",
      "Você reconhece a forma de uma rua. Não o nome. Mundos extintos não devem explicação a quem entrou por {portao}.",
    ],
  },
  simulacao: {
    titles: ["Ensaio sem plateia", "Cópia do seu gesto", "Sala de apostas vazia", "O roteiro erra o seu nome"],
    bodies: [
      "O andar {f} não é um lugar. É um ensaio. Constelações simulam você antes de ousar uma tela de verdade.",
      "Uma versão sua atravessa a sala meio segundo antes. A simulação testa o que você faria se já soubesse o fim.",
      "A plateia não está aqui. Está do lado de fora, no segundo estágio, onde o contato pleno ainda não cabe.",
    ],
  },
  corpo: {
    titles: ["A costela cede", "Memória na pele", "O que não volta", "Medida nova"],
    bodies: [
      "Do 41 ao 49 o corpo é o andar. O {f} reconstrói uma parte e pergunta se {nome} ainda responde por ela.",
      "A classe {classe} mora no gesto. A reconstrução mexe no gesto. Você pode entregar ou guardar um pedaço como era.",
      "Não é ferimento de luta. É a Torre decidindo que forma sobe daqui para a frente.",
    ],
  },
  reconstruidas: {
    titles: ["Constelação pela metade", "Luz que não fecha", "Nome incompleto", "Observatório sem dono"],
    bodies: [
      "O andar {f} é Constelação reconstruída. Ela está aqui e não está plena. A tela, de novo, porque o toque direto a plausibilidade não permite.",
      "Você caminha dentro de algo que um dia foi céu de alguém. Falta peça. O segundo estágio não devolve o que ainda não cabe.",
      "Elas observam de volta: status, entretenimento, aposta, ou a esperança de um fim. Nenhuma entra na sala.",
    ],
  },
  menores: {
    titles: ["Nome menor", "Lei pequena", "Aposta miúda", "Plateia de uma só"],
    bodies: [
      "Constelação menor, andar {f}. O nome é pequeno. O peso não é. Uma lei curta ocupa o corredor inteiro.",
      "Aqui o espetáculo é íntimo. Alguém de fora se diverte ou aposta pouco. A tela traduz, porque é o que a plausibilidade deixa.",
      "Você já não é tutorial. A Constelação menor trata {classe} como ofício, não como promessa.",
    ],
  },
  maiores: {
    titles: ["Margem do ápice", "O que não pode entrar", "Silêncio legislado", "Quase contato"],
    bodies: [
      "Andar {f}. Constelação maior. A plausibilidade a prende: quanto maior, menos ela pode tocar o que é pequeno — você, o chão, o objeto na mão.",
      "A tela acende e se recusa a ir além. Não é timidez. É o limite que segura o ápice no lugar.",
      "Habitat nenhum aqui é um troféu. É um cômodo compartilhado no ponto em que o céu não desce.",
    ],
  },
};

function generic(floor: number, c: Climber): Scene {
  const band = bandFor(floor);
  const pack = COPY[band.id] ?? COPY.tutorial;
  const title = pack.titles[floor % pack.titles.length] ?? band.name;
  const body = fill(pack.bodies[floor % pack.bodies.length] ?? band.line, floor, c);
  const relic = relicFor(floor);
  const system =
    floor >= 31 && floor % 5 === 0
      ? "A tela acompanha. Não é conversa. É o máximo de contato que a plausibilidade permite."
      : undefined;
  const integrity = band.id === "corpo" ? -6 : -3;
  return {
    floor,
    kicker: `Andar ${floor} · ${band.name}`,
    title,
    body,
    system,
    choices: [
      calm(floor, `No andar ${floor}, ${c.name} atravessou sem se expor. O habitat ficou.`),
      hard(
        floor,
        `No andar ${floor}, a adversidade ficou no corpo. ${band.name} anota ${c.name}.`,
        { integrity, relic },
      ),
    ],
  };
}

function base(floor: number, title: string, body: string, system?: string): Omit<Scene, "choices"> {
  const band = bandFor(floor);
  return { floor, kicker: `Andar ${floor} · ${band.name}`, title, body, system };
}

export function sceneFor(floor: number, c: Climber): Scene {
  switch (floor) {
    case 1:
      return {
        ...base(
          1,
          "O limiar",
          `${c.name} entra por ${c.gate} e cai na mesma Torre que qualquer outro país. Não há mapa. Há texto no ar — a única voz que a plausibilidade autoriza.`,
          "A Torre não fala de outro modo. Leia, ou atravesse no escuro.",
        ),
        choices: [
          calm(1, "Leu a tela e seguiu o corredor. A primeira lasca de sinal veio na mão.", {
            label: "Ler a tela e seguir",
            hint: "O tutorial começa pelo texto.",
            relic: {
              name: "Lasca de sinal",
              note: "Do limiar. Sai da Torre livremente; só muda de mão em contato direto.",
            },
          }),
          hard(1, "Atravessou o limiar sem ler. O corpo pagou a pressa; a adversidade ficou.", {
            label: "Atravessar sem ler",
            hint: "Adversidade logo no primeiro habitat.",
            integrity: -4,
            relic: undefined,
          }),
        ],
      };
    case 10:
      return {
        ...base(
          10,
          "Fim do tutorial",
          "O décimo andar fecha a escola. O que for concluído vira habitat compartilhado. Lá fora, a partir daqui, presença desperta adoece quem não despertou — e pode chegar à loucura.",
          "Décimo habitat. O mundo externo deixa de ser neutro.",
        ),
        choices: [
          calm(10, "O tutorial fechou em silêncio. Fora da Torre, a presença já não é inofensiva.", {
            label: "Selar o habitat e lembrar do lado de fora",
            hint: "Você sai deste andar sabendo o preço de voltar para as pessoas.",
          }),
          hard(10, "Forçou o último corredor do tutorial. A adversidade cruza o décimo com você.", {
            label: "Forçar o último corredor",
            hint: "Mais exposição. O aviso sobre os não-despertos continua de pé.",
            relic: {
              name: "Marca do décimo",
              note: "Prova de que o tutorial virou habitat. Sem preço.",
            },
          }),
        ],
      };
    case 11:
      return {
        ...base(
          11,
          "O primeiro reino",
          "A escola acabou. Aqui há fronteira, estandarte e uma lei que não veio do seu país. Quem entrou por outro portão cai no mesmo salão.",
        ),
        choices: [
          calm(11, "Apresentou-se na porta do reino. O habitat 11 ficou sem escândalo."),
          hard(11, "Cruzou a corte sem licença. O reino anotou a afronta como adversidade.", {
            label: "Cruzar a corte sem licença",
            relic: {
              name: "Selo de fronteira",
              note: "Do primeiro reino. Contato direto, ou não sai de você.",
            },
          }),
        ],
      };
    case 21:
      return {
        ...base(
          21,
          "O que já acabou",
          "Mundos extintos começam sem cerimônia. Uma cidade inteira ocupada pelo fim. Não há rei para ofender. Há o chão que insiste.",
        ),
        choices: [
          calm(21, "Caminhou pelo extinto sem reivindicar nada. O habitat ficou."),
          hard(21, "Desceu ao arquivo do fim. A adversidade veio com cinza que não esfria.", {
            label: "Descer ao arquivo do fim",
            relic: {
              name: "Cinza que não esfria",
              note: "De um mundo extinto. Não se vende. Se entrega em mão.",
            },
          }),
        ],
      };
    case 31:
      return {
        ...base(
          31,
          "A primeira simulação",
          "Constelações do segundo estágio ensaiam você. Motivo desta tela: status. Elas não entram. A plausibilidade reduz o contato a texto.",
          `Constelação em busca de ${motiveLabel(motiveForFloor(31))}. A simulação observa ${c.name}. Responder é vínculo em potencial — o efeito prático segue em aberto no livro.`,
        ),
        choices: [
          calm(31, "Atendeu a tela. A Constelação pede um vínculo que o livro ainda não precifica.", {
            label: "Atender a tela",
            hint: "Abre o diálogo etéreo. Não inventa bônus.",
            offerPatron: true,
          }),
          hard(31, "Seguiu a simulação sem responder. Ficou observada. A adversidade foi real mesmo assim.", {
            label: "Seguir sem responder",
            hint: "Recusa muda o registro. Não apaga a observação.",
            attention: "observada",
            relic: undefined,
          }),
        ],
      };
    case 41:
      return {
        ...base(
          41,
          "O corpo entra em obra",
          "Reconstrução final. Não é castigo: é a faixa 41–49. O que subir daqui não desce com a mesma forma. A classe continua sua; a carne, nem tanto.",
        ),
        choices: [
          calm(41, "Entregou o corpo ao processo. A integridade cedeu para a forma nova.", {
            label: "Entregar o corpo ao processo",
            hint: "A reconstrução avança. Menos exposição.",
            integrity: 8,
          }),
          hard(41, "Guardou uma parte como era. A Torre anotou a resistência como adversidade.", {
            label: "Guardar uma parte como era",
            hint: "Você sobe mais incompleto. A letra pode ceder.",
            integrity: -8,
          }),
        ],
      };
    case 49:
      return {
        ...base(
          49,
          "A última peça",
          "Último andar antes do portão. O corpo precisa caber no segundo estágio, ou subir mesmo assim, inacabado. Nenhum dos dois está escrito como certo.",
        ),
        choices: [
          calm(49, "Aceitou a forma reconstruída. O portão vai encontrar um corpo que coube.", {
            label: "Aceitar a forma reconstruída",
            integrity: 12,
          }),
          hard(49, "Subiu incompleto. A adversidade entra no portão junto com o que faltou.", {
            label: "Subir incompleto",
            integrity: -10,
            relic: {
              name: "Pele de antes",
              note: "O que a reconstrução não levou. Só passa de mão em mão.",
            },
          }),
        ],
      };
    case 50:
      return {
        ...base(
          50,
          "Portão do segundo estágio",
          "A Torre muda de natureza. Do outro lado, Constelações reconstruídas — presentes, ainda não plenas. A tela acende porque elas não podem tocar você de outro modo.",
          "Segundo estágio. A observação deixa de ser rumor. Uma Constelação aposta em quem cruza.",
        ),
        choices: [
          calm(50, "Cruzou o portão em silêncio. O segundo estágio começou sem discurso.", {
            label: "Cruzar em silêncio",
            offerPatron: true,
            hint: "O portão abre o diálogo mesmo assim. Aceitar o vínculo é outra tela.",
          }),
          hard(50, "Cruzou exigindo ver quem observa. Adversidade no portão. A tela não vira corpo.", {
            label: "Exigir ver quem observa",
            offerPatron: true,
            integrity: -4,
          }),
        ],
      };
    case 80:
      return {
        ...base(
          80,
          "A primeira menor",
          "Constelações menores. O nome é curto, a lei não. Alguém observa por entretenimento — a tela é o camarote que a plausibilidade permite.",
          "Constelação menor. Motivo: entretenimento. O espetáculo é você, e o contato continua etéreo.",
        ),
        choices: [
          calm(80, "Deixou a Constelação menor assistir. A tela ofereceu vínculo sem efeito fechado.", {
            label: "Deixar que assistam",
            offerPatron: true,
          }),
          hard(80, "Recusou o espetáculo e atravessou a lei menor à força.", {
            label: "Recusar o espetáculo",
            attention: "observada",
            relic: {
              name: "Pedra de nome menor",
              note: "De uma Constelação menor. Sem moeda, sem tabela.",
            },
          }),
        ],
      };
    case 95:
      return {
        ...base(
          95,
          "Onde o ápice começa",
          "Constelações maiores. A plausibilidade as prende: quanto mais plenas, menos podem descer até uma pessoa. A tela é o máximo. O motivo, desta vez, é esperança de um fim.",
          "Ápice. A Constelação não entra. Ela espera um fim, e só pode dizê-lo assim.",
        ),
        choices: [
          calm(95, "Leu a esperança de um fim e não prometeu nada. O vínculo, se houver, fica etéreo.", {
            label: "Ler sem prometer",
            offerPatron: true,
          }),
          hard(95, "Tentou um contato que a tela recusou. A plausibilidade segurou o ápice no lugar.", {
            label: "Forçar o contato",
            hint: "Não quebra a regra. Só registra a tentativa.",
            integrity: -5,
            attention: "dialogo",
          }),
        ],
      };
    case 100:
      return {
        ...base(
          100,
          "Cem",
          `${c.name} chega ao último habitat. A Constelação maior continua presa pela plausibilidade. Objetos podem sair. Ela, não. O andar concluído fica compartilhado, como todos os outros.`,
          "Não há andar 101 neste registro. O ápice não se entrega.",
        ),
        choices: [
          calm(100, "O centésimo habitat ficou. A Constelação maior não desceu. A escalada, neste registro, para aqui.", {
            label: "Registrar o habitat e permanecer",
            hint: "Fecha a Torre sem fingir um epílogo que o livro não deu.",
          }),
          hard(100, "Forçou o ápice. A tela não quebrou. A adversidade ficou; a plausibilidade também.", {
            label: "Forçar o ápice uma última vez",
            integrity: -6,
            relic: {
              name: "Margem da plausibilidade",
              note: "O que sobrou quando o ápice não entrou em contato. Passa só de mão em mão.",
            },
          }),
        ],
      };
    default:
      return generic(floor, c);
  }
}
