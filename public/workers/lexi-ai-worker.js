import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2';
const MODEL = 'onnx-community/Qwen2.5-0.5B-Instruct';
let modelPromise;
env.allowLocalModels = false;
async function getModel() {
  if (!modelPromise) modelPromise = pipeline('text-generation', MODEL, { dtype: 'q4' });
  return modelPromise;
}
self.onmessage = async (event) => {
  const { id, task, input } = event.data;
  try {
    const model = await getModel();
    const system = task === 'translate'
      ? 'Translate the supplied text into ' + input.target + '. Output only the translation.'
      : task === 'summarize'
        ? 'Summarize the supplied text. Keep the same language. Output only the summary.'
        : 'Write clear, useful content for the user request. Follow the requested tone and format.';
    const prompt = task === 'generate' ? input.prompt : input.text;
    const result = await model([{ role: 'system', content: system }, { role: 'user', content: prompt }], {
      max_new_tokens: task === 'generate' ? 700 : 500,
      temperature: 0.6,
      do_sample: true
    });
    const generated = result[0].generated_text;
    const output = Array.isArray(generated)
      ? (generated.filter((m) => m.role === 'assistant').pop()?.content || '')
      : generated;
    self.postMessage({ id, type: 'result', data: { output: String(output).trim(), model: 'Qwen2.5 0.5B local', latencyMs: 0 } });
  } catch (error) {
    self.postMessage({ id, type: 'error', error: { code: 'LOCAL_MODEL_ERROR', message: error?.message || 'The local model failed to load.' } });
  }
};
