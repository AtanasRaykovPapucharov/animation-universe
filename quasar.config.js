import { defineConfig } from '#q-app'

export default defineConfig(() => ({
  boot: ['i18n', 'theme'],
  css: ['fonts.css', 'tokens.css', 'app.css'],
  extras: ['material-icons'],
  build: {
    target: { browser: ['es2022', 'chrome115', 'firefox115', 'safari15.4'] },
    vueRouterMode: 'hash',
    // Relative base: the build can be served from any folder.
    publicPath: './',
    // `npm run build:single`: one script and one stylesheet with the fonts inside
    extendViteConf(conf) {
      if (!process.env.SINGLE) return
      conf.build.assetsInlineLimit = () => true
      conf.build.cssCodeSplit = false
      conf.build.rolldownOptions = { ...conf.build.rolldownOptions, output: { ...conf.build.rolldownOptions?.output, codeSplitting: false } }
    },
    distDir: process.env.SINGLE ? 'dist/single' : 'dist/spa'
  },
  devServer: { open: false, port: 9000 },
  framework: {
    config: { dark: true, notify: { position: 'bottom-left', timeout: 2400 } },
    plugins: ['Notify', 'Dialog', 'Dark', 'Meta']
  }
}))
