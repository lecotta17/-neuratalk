const RESPONSES: { match: RegExp; reply: string }[] = [
  {
    match: /exame|beta|ultrassom|sangue/i,
    reply:
      "Seus exames ficam em Clínico–FIV → Exames. Resultados com anexo aparecem assim que a clínica publicar.",
  },
  {
    match: /consulta|agenda|remarcar/i,
    reply:
      "Você pode ver e remarcar consultas em Agenda. Horários disponíveis seguem a disponibilidade da equipe.",
  },
  {
    match: /medicamento|medicação|remédio/i,
    reply:
      "As medicações do dia estão listadas no seu ciclo. Marque como aplicada após o uso ou fale com a enfermagem.",
  },
  {
    match: /ciclo|fase|estímulo|transferência/i,
    reply:
      "Seu ciclo atual mostra a fase em andamento. Em caso de dúvida sobre o protocolo, converse com sua médica.",
  },
  {
    match: /olá|oi|bom dia|boa tarde/i,
    reply: "Olá! Sou a assistente fertify. Posso ajudar com ciclo, exames, agenda e medicações.",
  },
];

export function mockAssistantReply(message: string): string {
  const hit = RESPONSES.find((r) => r.match.test(message));
  if (hit) return hit.reply;
  return "Entendi. Em uma clínica real, eu consultaria seu prontuário. Por enquanto, explore Dashboard, Clínico–FIV ou Agenda — ou fale com a recepção.";
}
