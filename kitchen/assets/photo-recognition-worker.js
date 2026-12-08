import {pipeline, env} from './vendor/transformers-3.8.1.min.js';

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
let detector;
self.onmessage = async event => {
  const {id, image, labels} = event.data;
  if (!Number.isInteger(id) || typeof image !== 'string' || !image.startsWith('data:image/jpeg;') || !Array.isArray(labels) || labels.length > 40) return;
  try {
    if (!detector) {
      self.postMessage({id, type:'status', text:'Preparing the recognition model; reusing saved files when available…'});
      detector = await pipeline('zero-shot-object-detection', 'Xenova/owlvit-base-patch32', {
        revision:'b75f4e52949639c3bb0b96546ea4149482f6e7ef', device:'wasm', dtype:'q8',
        progress_callback: progress => {
          if (progress.status === 'progress' && progress.file?.endsWith('.onnx')) {
            self.postMessage({id, type:'progress', percent:Math.round(progress.progress)});
          }
        },
      });
    }
    self.postMessage({id, type:'status', text:'Looking for visible ingredients. This may take a little while…'});
    const detections = await detector(image, labels, {threshold:0.075, top_k:40});
    self.postMessage({id, type:'result', detections});
  } catch (_) {
    self.postMessage({id, type:'error', text:'Photo recognition could not finish on this device or connection. Enter ingredients below, or retry the photo.'});
  }
};
