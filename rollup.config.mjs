import { rmSync } from "node:fs";
import terser from "@rollup/plugin-terser";

let distCleaned = false;

const cleanDist = () => ({
  name: "clean-dist",
  buildStart() {
    if (distCleaned) return;
    distCleaned = true;
    rmSync("dist", { recursive: true, force: true });
  }
});

const terserOptions = {
  compress: {
    passes: 2
  }
};

const emitEsmPackageJson = () => ({
  name: "emit-esm-package-json",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "package.json",
      source: '{\n  "type": "module"\n}\n'
    });
  }
});

export default [
  {
    input: "src/lazyload.js",
    plugins: [cleanDist()],
    output: [
      {
        file: "dist/lazyload.iife.js",
        name: "LazyLoad",
        format: "iife",
        sourcemap: true
      },
      {
        file: "dist/lazyload.iife.min.js",
        name: "LazyLoad",
        format: "iife",
        sourcemap: true,
        plugins: [terser(terserOptions)]
      },
      {
        file: "dist/lazyload.js",
        name: "LazyLoad",
        format: "umd",
        sourcemap: true
      },
      {
        file: "dist/lazyload.min.js",
        name: "LazyLoad",
        format: "umd",
        sourcemap: true,
        plugins: [terser(terserOptions)]
      }
    ]
  },
  {
    input: "src/lazyload.js",
    plugins: [cleanDist()],
    output: [
      {
        file: "dist/esm/lazyload.js",
        format: "esm",
        sourcemap: true,
        plugins: [emitEsmPackageJson()]
      },
      {
        file: "dist/esm/lazyload.min.js",
        format: "esm",
        sourcemap: true,
        plugins: [terser(terserOptions)]
      }
    ]
  }
];
