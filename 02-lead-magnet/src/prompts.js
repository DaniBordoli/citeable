// Genera los prompts que un comprador real le haría a una IA para descubrir productos
// en una categoría. Estos son los prompts donde QUEREMOS que la marca aparezca.

/**
 * @param {object} cfg
 * @param {string} cfg.category   - p.ej. "project management software for engineering teams"
 * @param {string[]} [cfg.competitors]
 * @param {string} [cfg.useCase]  - p.ej. "startups"
 * @param {string[]} [cfg.customPrompts]
 * @param {number} [cfg.promptCount]
 * @returns {string[]}
 */
export function generatePrompts(cfg) {
  const category = cfg.category?.trim();
  const useCase = cfg.useCase?.trim();
  const competitors = cfg.competitors || [];

  // Templates de "buyer intent": así pregunta la gente cuando busca qué herramienta usar.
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

  // Prompts custom van primero (el usuario sabe qué le importa).
  const custom = (cfg.customPrompts || []).filter(Boolean);
  const generated = templates.filter(Boolean);

  const all = [...custom, ...generated];
  const limit = cfg.promptCount && cfg.promptCount > 0 ? cfg.promptCount : 6;
  return all.slice(0, limit);
}
