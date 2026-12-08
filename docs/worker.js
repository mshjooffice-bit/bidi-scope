'use strict';
/**
 * Bidi Scope 3.0 — Local Web Worker for large/batch inspections
 * Keeps the UI responsive and supports cancellation via worker.terminate().
 * Loads only same-origin local scripts (zero external network requests).
 */
importScripts('./core.js', './workbench.js', './engine.js');

let confusablesLoaded = false;

self.addEventListener('message', function(event){
  const msg = event.data || {};
  try {
    if (msg.includeConfusables && !confusablesLoaded) {
      importScripts('./data/confusables.js');
      confusablesLoaded = true;
    }
    const conf = confusablesLoaded && self.BidiConfusablesData ? self.BidiConfusablesData : null;

    if (msg.type === 'analyze') {
      const bytes = msg.bytes instanceof Uint8Array ? msg.bytes : new Uint8Array(msg.bytes);
      const report = self.BidiEngine.analyze(bytes, {
        mode: msg.mode,
        keys: !!msg.keys,
        forbidEmbeddings: !!msg.forbidEmbeddings,
        fileName: msg.fileName || '',
        confusables: msg.includeConfusables ? conf : null,
        includeConfusables: !!msg.includeConfusables
      });
      self.postMessage({ id: msg.id, ok: true, result: report });
      return;
    }
    if (msg.type === 'clean') {
      const bytes = msg.bytes instanceof Uint8Array ? msg.bytes : new Uint8Array(msg.bytes);
      const result = self.BidiEngine.clean(bytes, msg.options || {});
      self.postMessage({ id: msg.id, ok: true, result });
      return;
    }
    if (msg.type === 'compare') {
      const result = self.BidiEngine.compareTexts(msg.textA || '', msg.textB || '', {
        confusables: msg.includeConfusables ? conf : null
      });
      self.postMessage({ id: msg.id, ok: true, result });
      return;
    }
    self.postMessage({ id: msg.id, ok: false, error: 'Unsupported worker task' });
  } catch (err) {
    self.postMessage({ id: msg.id, ok: false, error: err instanceof Error ? err.message : 'Worker error' });
  }
});
