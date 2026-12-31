import "@fontsource/fredoka/latin-600.css";
import "@fontsource-variable/nunito/index.css";
import "./style.css";

export const metadata = {
  title: "Midnight on the Mountain · Happy New Year 2027!",
  description: "Every little step brought us here. A tiny mountain adventure for you."
};
export default function Layout({children}) {
  return <html lang="en"><body>{children}</body></html>;
}
