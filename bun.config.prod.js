await Bun.build({
  entrypoints: ['./src/index.html'],
  outdir: './dist',
  minify: true,     
  target: 'browser',
  sourcemap: 'linked', 
  splitting: true,     
})