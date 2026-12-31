import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js'

let model
self.onmessage = async ({data}) => {
  try {
    model ??= await pipeline('text-generation', 'HuggingFaceTB/SmolLM2-135M-Instruct', {
      dtype: 'q4',
      device: 'wasm',
      progress_callback: event => {
        if (event.status === 'progress' && event.file.endsWith('.onnx')) {
          self.postMessage({progress: Math.round(event.progress)})
        }
      }
    })
    if (!data.length) {
      self.postMessage({ready:true})
      return
    }
    const messages = [
      {role:'system',content:'You are a friendly English-speaking friend. Chat in simple English. Reply naturally in one or two short sentences. Do not give lessons or quizzes.'},
      {role:'user',content:'Hi! How are you?'},
      {role:'assistant',content:'I am good, thanks! How was your day?'},
      {role:'user',content:'I like soccer.'},
      {role:'assistant',content:'That sounds fun! Do you play with friends?'},
      ...data.slice(-7)
    ]
    const result = await model(messages, {
      max_new_tokens: 40, do_sample: false, repetition_penalty: 1.08
    })
    const text = result[0].generated_text.at(-1).content.trim()
    const reply = text.match(/^.*?[.!?](?:\s|$)/)?.[0].trim() || text
    if (!reply) throw new Error('Empty response')
    self.postMessage({reply})
  } catch (error) {
    self.postMessage({error: String(error)})
  }
}
