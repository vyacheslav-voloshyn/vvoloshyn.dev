// Runs in <head> before first paint so a stored choice never flashes the other theme.
const SCRIPT = `try{var t=localStorage.getItem('vv-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
