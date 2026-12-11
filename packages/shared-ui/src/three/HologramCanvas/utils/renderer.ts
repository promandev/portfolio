type Context = {
  getExtension: (name: 'WEBGL_debug_renderer_info') => { UNMASKED_RENDERER_WEBGL: number } | null;
  getParameter: (parameter: number) => unknown;
};

// Software renderers draw on the CPU and cannot afford the post-processing.
export const isSoftwareRenderer = (context: Context) => {
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';

  return /swiftshader|llvmpipe|software|basic render/i.test(name);
};
