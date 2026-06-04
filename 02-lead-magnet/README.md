# AI Visibility Checker — core engine de Citeable

Manda los prompts que tus compradores le hacen a la IA, detecta si tu marca aparece (y dónde), quién te gana, qué fuentes cita la IA, y calcula tu score de visibilidad.

Es el **lead magnet gratis** y el corazón del producto. Cero dependencias: solo Node 18+.

## Cómo correrlo

1. **Keys.** Copiá `.env.example` a `.env` y completá al menos una API key. Con que tengas OpenAI o Perplexity alcanza para probar. *(Perplexity es el más interesante para GEO porque busca en la web en vivo y devuelve fuentes citadas.)*

   ```bash
   cp .env.example .env
   # editá .env y pegá tus keys
   ```

2. **Config.** Copiá `config.example.json` a `config.json` y poné tu marca, categoría y competidores. (Si no creás `config.json`, usa el example con Linear de demo.)

   ```bash
   cp config.example.json config.json
   ```

3. **Correr:**

   ```bash
   node index.js
   # o con una config específica:
   node index.js mi-config.json
   ```

Imprime el reporte en consola y guarda el detalle completo en `last-report.json`.

## Qué calcula

- **Visibilidad global** — % de respuestas donde aparece tu marca.
- **Share of voice** — tus menciones vs. las de competidores.
- **Por modelo** — visibilidad y posición promedio en cada LLM.
- **Competidores más citados** — quién te gana.
- **Fuentes que cita la IA** — dónde tenés que estar listado/reseñado.
- **Gaps** — prompts donde NO aparecés (= oportunidades de contenido).
- **Recomendaciones** — acciones concretas (por ahora con reglas; luego las potenciamos con un LLM).

## Estructura

```
02-lead-magnet/
├── index.js              # entry point + reporte en consola
├── src/
│   ├── providers.js      # OpenAI, Perplexity, Gemini, Claude (interfaz común)
│   ├── prompts.js        # genera prompts de "buyer intent" desde la categoría
│   └── checker.js        # motor: análisis de menciones, scoring, agregación
├── config.example.json
└── .env.example
```

## Notas técnicas

- **OpenAI / Gemini / Claude** responden desde su conocimiento paramétrico (no buscan en la web por defecto) → reflejan si el modelo "conoce" tu marca. **Perplexity** sí busca en vivo y cita fuentes. Para el reporte de GEO, ambos ángulos importan.
- El costo por chequeo es bajo (1 llamada por prompt × modelo). Para la versión web vamos a cachear y limitar por plan.

## Próximos pasos

1. Conectar este motor a una API web (Next.js route) → el checker gratis de la landing.
2. Recomendaciones potenciadas con LLM (analizar el contenido de los competidores).
3. Histórico en DB + reporte semanal por email.
