// Mounts a demo on a static preview page. Everything lives in a shadow root, so the page's stylesheets and the
// demo's Tailwind build cannot touch each other. Fonts are the ones the page already declares.
import { createContext, useContext, type ComponentType } from "react"
import { createRoot } from "react-dom/client"

type DemoRoot = { root: ShadowRoot; portal: HTMLElement }
const Context = createContext<DemoRoot | null>(null)

export function useDemoRoot(): DemoRoot {
  const value = useContext(Context)
  if (!value) throw new Error("A demo must be rendered through mount()")
  return value
}

const PROPERTY = /@property\s+(--[\w-]+)\s*\{[^}]*\}/g

// @property is ignored inside a shadow root, so Tailwind's registrations go to the document, once each.
function register(css: string) {
  let sheet = document.head.querySelector<HTMLStyleElement>("style[data-rev-demo-props]")
  if (!sheet) {
    sheet = document.head.appendChild(document.createElement("style"))
    sheet.dataset.revDemoProps = ""
  }
  for (const [rule, name] of css.matchAll(PROPERTY)) {
    if (!sheet.textContent!.includes(`@property ${name}{`) && !sheet.textContent!.includes(`@property ${name} {`)) sheet.textContent += rule
  }
}

const HOST = ":host{all:initial;display:block}.demo-root{display:block;overflow:clip;text-align:left}"

export function mount(id: string, classes: string, styles: string[], App: ComponentType) {
  const css = styles.join("\n")
  register(css)
  for (const host of document.querySelectorAll<HTMLElement>(`[data-rev-demo="${id}"]`)) {
    const root = host.attachShadow({ mode: "open" })
    const style = document.createElement("style")
    style.textContent = HOST + css.replace(PROPERTY, "")
    const wrap = document.createElement("div")
    wrap.className = `demo-root ${classes}`
    wrap.lang = "en"
    wrap.dir = "ltr"
    root.append(style, wrap)
    createRoot(wrap).render(
      <Context.Provider value={{ root, portal: wrap }}>
        <App />
      </Context.Provider>,
    )
    host.dataset.ready = ""
  }
}
