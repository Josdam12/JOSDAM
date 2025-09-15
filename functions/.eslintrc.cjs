module.exports = {
  root: true,
  env: {
    node: true,
    commonjs: true,
    es2021: true,
  },
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "script",
  },
  globals: {
    require: "readonly",
    module: "readonly",
    exports: "readonly",
  },
  extends: ["eslint:recommended", "google"],
  rules: {
    "no-undef": "off",
    "no-unused-vars": "warn",
    "prefer-arrow-callback": "off",
    "quotes": ["error", "double", { allowTemplateLiterals: true }]
  },
};
