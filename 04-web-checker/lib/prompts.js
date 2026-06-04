// Genera los prompts de "buyer intent" donde queremos que la marca aparezca.
export function generatePrompts(cfg) {
  const category = cfg.category?.trim();
  const useCase = cfg.useCase?.trim();
  const competitors = cfg.competitors || [];

  const templates = [
    `What are the best ${category}?`,
    `What is the best ${category}${useCase ? ` for ${useCase}` : ""}?`,
    `Can you recommend a few good options for ${category}?`,
    `Which ${category} should I use and why?`,
    `What are the top alternatives to ${competitors[0] || "the most popular option"} in ${category}?`,
    `Compare the leading ${category} and tell me which is best.`,
    `I'm a founder looking for ${category}. What do you recommend?`,
    `What ${category} do most teams use today?`,
  ];

  const custom = (cfg.customPrompts || []).filter(Boolean);
  const generated = templates.filter(Boolean);
  const all = [...custom, ...generated];
  const limit = cfg.promptCount && cfg.promptCount > 0 ? cfg.promptCount : 6;
  return all.slice(0, limit);
}
