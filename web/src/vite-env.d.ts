/// <reference types="vite/client" />
declare module '*.md?raw' {
  const innhold: string;
  export default innhold;
}
