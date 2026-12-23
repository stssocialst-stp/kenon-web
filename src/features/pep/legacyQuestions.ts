/**
 * Fixed questions of the PEP+ execution and supervision forms, copied verbatim from the legacy
 * frontend (openimis-fe_js src/prl/pages/SessionExecutionFormPage.js and SessionSupervisionFormPage.js).
 * The text is stored as "descricao" in the JSON answers, so it must not change or old records stop matching.
 */
export const PRACTICES = [
  "Cuidaram de si mesmo para garantir melhor qualidade de cuidado para as crianças.",
  "Mantiveram rotinas diárias consistentes",
  "Comunicaram-se positivamente com as crianças",
  "Estimularam a aprendizagem através do brincar",
  "Implementaram hábitos alimentares saudáveis",
  "Garantiram a segurança da criança em casa",
  "Garantiram a segurança da criança fora de casa",
  "Promoveram hábitos de higiene e cuidados com a saúde de toda a família.",
  "Conversaram sobre consentimento e mudanças no corpo",
  "Ajudaram ao adolescente a estabelecer metas e pensar sobre o futuro.",
  "Praticaram técnicas de gestão do estresse para cuidar de si e da criança.",
  "Respeitaram e promoveram os direitos da criança dentro do ambiente familiar.",
  "Implementaram práticas de planeamento financeiro para administrar os recursos da família.",
] as const

export const CHALLENGES = [
  "Dificuldade em adaptar a linguagem do conteúdo para o nível de compreensão das famílias.",
  "Resistência dos cuidadores em aceitar novas práticas ou conceitos propostos.",
  "Pouco tempo disponível para abordar todas as mensagens-chave de maneira aprofundada.",
  "Desinteresse ou falta de engajamento dos cuidadores durante a sessão.",
  "Distrações no ambiente da sessão (barulho, interrupções, falta de atenção).",
  "Dificuldade em manter o foco dos cuidadores na discussão do tema.",
  "Material visual insuficiente para a discussão",
  "Dificuldade em abordar temas sensíveis sem causar desconforto.",
  "Falta de exemplos práticos na rotina das famílias que ajudem a reforçar a mensagem.",
  "Desafios em promover a participação de todos, com alguns cuidadores permanecendo em silêncio.",
  "Necessidade de reforçar conceitos complexos ou desconhecidos pelos cuidadores.",
] as const

export const EXEC_STRENGTHS = [
  "a: Promoveu a participação ativa de todos os cuidadores presentes.",
  "b: Reforçou o compartilhamento de experiências pessoais e reflexões pelos cuidadores.",
  "c: Envolveu as famílias de forma que elas demonstraram interesse e envolvimento com o tema da sessão.",
  "d: Incentivou o compartilhamento de compromissos e estratégias discutidas na sessão anterior pelos cuidadores.",
  "f: Proporcionou um ambiente acolhedor, garantindo tempo de fala e respeito aos participantes.",
  "g: Executou a escuta ativa e promoveu a empatia entre os cuidadores.",
  "h: Garantiu amplo entendimento e aceitação das mensagens-chave transmitidas dentre as famílias.",
  "i: Proporcionou um ambiente acolhedor aos cuidadores, permitindo que demonstrassem curiosidade e desejo de aprender.",
  "j: Incentivou a colaboração durante a sessão",
] as const

export const EXEC_ATTENTION = [
  "a: Precisa trabalhar formas diferentes de engajar todos os cuidadores durante a sessão para evitar participação passiva ou limitada dos cuidadores.",
  "b: Precisa dedicar mais tempo para abordar todas as atividades e os tópicos previstos durante a sessão.",
  "c: Precisa explorar outras formas de comunicar as mensagens-chave tendo em vista as dificuldades de entendimento pelos cuidadores.",
  "d: Precisa atuar em prol de acolher e incluir a participação das famílias a fim de eliminar desconforto em compartilhar experiências pessoais.",
  "f: Precisa atuar de forma a estabelecer um ambiente colaborativo e de apoio mútuo entre as famílias da sessão, incentivando o diálogo e valorizando a participação.",
  "g: Precisa comunicar de maneira diferente sobre a importância das práticas positivas discutidas em sessão.",
  "h: Precisa estar apto para lidar com temas sensíveis ou complexos durante a sessão, explorando o conteúdo com base na participação e sem julgar as famílias.",
  "i: Precisa se colocar com mais confiança na condução da sessão",
] as const

export const EXEC_METHOD = [
  "a: Anotou a presença dos cuidadores.",
  "b: Deu boas-vindas aos cuidadores.",
  "c: Reviu os compromissos do mês passado.",
  "d: Fez a discussão com a imagem com perguntas no guia.",
  "e: Compartilhou as mensagens chave.",
  "f: Facilitou a prática de acordo com o guia.",
  "g: Fez a reflexão de acordo com o guia.",
  "h: Pediu os compromissos aos cuidadores.",
  "i: Informou sobre a próxima sessão.",
  "j: Preencheu o relatório de execução da sessão.",
] as const

export const SUP_STRENGTHS = [
  "Promoveu a participação ativa de todos os cuidadores presentes.",
  "Reforçou o compartilhamento de experiências pessoais e reflexões pelos cuidadores.",
  "Envolveu as famílias de forma que elas demonstraram interesse e envolvimento com o tema da sessão.",
  "Incentivou o compartilhamento de compromissos e estratégias discutidas na sessão anterior pelos cuidadores.",
  "Proporcionou um ambiente acolhedor, garantindo tempo de fala e respeito aos participantes.",
  "Executou a escuta ativa e promoveu a empatia entre os cuidadores.",
  "Garantiu amplo entendimento e aceitação das mensagens-chave transmitidas dentro das famílias.",
  "Proporcionou um ambiente acolhedor aos cuidadores, permitindo que demonstrassem curiosidade e desejo de aprender.",
  "Incentivou a colaboração durante a sessão",
  "Outro",
] as const

export const SUP_ATTENTION = [
  "Precisa trabalhar formas diferentes de engajar todos os cuidadores durante a sessão para evitar participação passiva ou limitada dos cuidadores.",
  "Precisa dedicar mais tempo para abordar todas as atividades e os tópicos previstos durante a sessão.",
  "Precisa explorar outras formas de comunicar as mensagens-chave tendo em vista as dificuldades de entendimento pelos cuidadores.",
  "Precisa atuar em prol de acolher e incluir a participação das famílias a fim de eliminar desconforto em compartilhar experiências pessoais.",
  "Precisa atuar de forma a estabelecer um ambiente colaborativo e de apoio mútuo entre as famílias da sessão, incentivando o diálogo e valorizando a participação.",
  "Precisa comunicar de maneira diferente sobre a importância das práticas positivas discutidas em sessão.",
  "Precisa estar apto para lidar com temas sensíveis ou complexos durante a sessão, explorando o conteúdo com base na participação e sem julgar as famílias.",
  "Precisa se colocar com mais confiança na condução da sessão",
  "Outro",
] as const

export const SUP_METHOD = [
  "Anotou a presença dos cuidadores.",
  "Deu boas-vindas aos cuidadores.",
  "Reviu os compromissos do mês passado.",
  "Fez a discussão com a imagem com perguntas no guia.",
  "Compartilhou as mensagens chave.",
  "Facilitou a prática de acordo com o guia.",
  "Fez a reflexão de acordo com o guia.",
  "Pediu os compromissos aos cuidadores.",
  "Informou sobre a próxima sessão.",
  "Preencheu o relatório de execução da sessão.",
] as const

export const YES_NO = ['Sim', 'Não', 'N/A'] as const
export const ONE_TWO = ['1', '2', 'N/A'] as const
export const METHOD_SCALE = ['Não fez', 'Não adequado', 'Adequado', 'Excelente', 'N/A'] as const
