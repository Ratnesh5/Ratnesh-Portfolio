import { createFlowRenderer } from './flow.js';

let renderer;
self.onmessage = ({ data }) => {
  if (data.type === 'init') {
    renderer = createFlowRenderer(data.surface);
    renderer.handle({ type: 'resize', width: data.width, height: data.height });
  } else {
    renderer?.handle(data);
  }
};
