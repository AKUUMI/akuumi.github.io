import { useState, useEffect } from "react";
import { flushSync } from "react-dom";
import Markdown from "react-markdown";
import { projects, gh, translations, friends, logs } from "./data";
import { Stats, Translation, Profile } from "./api";
const menu = [
  "Inicio",
  "Traducciones",
  "Proyectos",
  "Devlog",
  "Sobre mí",
  "Links",
];
const paths = [
  "inicio",
  "traducciones",
  "proyectos",
  "devlog",
  "sobre-mi",
  "links",
];
import snapshot from "./snapshot.json";
import pages from "./pages.json";
const href = (path: string) => path === "inicio" ? "/" : "/" + path + "/";
export const route = () => location.pathname.replace(/^\/|\/$/g, "") || "inicio";
export function normalizeLegacyRoute() {
  if (!location.hash.startsWith("#/")) return;
  const legacy = new URL(location.hash.slice(1), location.origin);
  const target = href(legacy.pathname.replace(/^\/|\/$/g, "") || "inicio");
  if (legacy.origin === location.origin && Object.hasOwn(pages, target)) {
    history.replaceState(history.state, "", target + (legacy.search || location.search) + legacy.hash);
  }
}
function Threads() {
  return (
    <article>
      <h2>Proyectos</h2>
      {projects.map((p, i) => (
        <a key={p.id} className="row" href={href("proyectos/" + p.id)}>
          <span className="num">0{i + 1}</span>
          <span>
            <b>{p.name}</b>
            <small>{p.status}</small>
          </span>
          <em>{p.kind} ⟶</em>
        </a>
      ))}
    </article>
  );
}
function Diary({ brief = false }) {
  const [filter, change] = useState("Todo");
  const entries = logs.filter(
    (l) => filter === "Todo" || l.category === filter,
  );
  return (
    <article>
      <h2>{brief ? "Actualizaciones" : "Devlog"}</h2>
      {!brief && (
        <div className="filters">
          {Array.from(new Set(["Todo", ...logs.map((l) => l.category)])).map(
            (c) => (
              <button
                key={c}
                aria-pressed={filter === c}
                onClick={() => change(c)}
              >
                {c}
              </button>
            ),
          )}
        </div>
      )}
      {entries.slice(0, brief ? 3 : undefined).map((l) =>
        brief ? (
          <a className="row" key={l.date} href={href("devlog/" + l.date)}>
            <time>{l.date}</time>
            {l.title}
          </a>
        ) : (
          <section key={l.date}>
            <small>
              {l.date}　/　{l.category}
            </small>
            <h3>
              <a href={href("devlog/" + l.date)} style={{ color: "inherit", textDecoration: "inherit" }}>
                {l.title}
              </a>
            </h3>
            <Markdown>{l.body.split(/\r?\n\s*\r?\n/)[0]}</Markdown>
          </section>
        ),
      )}
    </article>
  );
}
function Page({ path }: { path: string }) {
  const project = projects.find((p) => path === "proyectos/" + p.id);
  if (project)
    return (
      <article>
        <h2>{project.name}</h2>
        <section>
          <small>AKUMI　/　{project.kind}</small>
          <h3>{project.status}</h3>
          <p>{project.description}</p>
          {project.id === "akari" && (
            <p>
              <a href="/devlog/2026-12-16/">
                16 dic 2026 · Arte ASCII en el README
              </a>
            </p>
          )}
          {project.id === "the-velvet-archive" && (
            <>
              <p>Más de 18,000 páginas de documentación y herramientas de consulta. Nació de una broma entre amigos y fue desarrollado principalmente mediante vibe coding con Codex.</p>
              <p>Un proyecto experimental hecho por diversión.</p>
              <p><a href={gh + "/" + project.repo}>GitHub</a></p>
            </>
          )}
          {project.repo && <Stats repo={project.repo} />}
          <a href={project.link}>{project.label} ⟶</a>
          <hr />
          <a href="/proyectos/">← Proyectos</a>
        </section>
      </article>
    );
  const entry = logs.find((l) => path === "devlog/" + l.date);
  if (entry)
    return (
      <article>
        <h2>{entry.title}</h2>
        <section>
          <time>
            {entry.date} · {entry.category}
          </time>
          <Markdown>{entry.body}</Markdown>
          <a href="/devlog/">← Devlog</a>
        </section>
      </article>
    );
  switch (path) {
    case "inicio":
      return (
        <>
          <figure>
            <a href="/sobre-mi/" aria-label="Sobre mí">
              <img
                src="./vanilla.webp"
                alt="Vanilla con lazo azul y una jaula dorada"
              />
            </a>
          </figure>
          <div className="desk">
            <div className="letter">
              ¡Hola! Soy AKUMI{" "}
              <span style={{ whiteSpace: "nowrap" }}>(｡･ω･｡)</span> <br />
              Estudio ingeniería en sistemas en México. Aquí guardo mis
              traducciones y los proyectos que hago en mis ratos libres.
            </div>
            {translations.map((item) => (
              <a
                key={item.repo}
                className="feature"
                href={item.repo === "sister-other-paranoia-es"
                  ? snapshot["sister-other-paranoia-es/releases"][0].assets.find((asset) => asset.name.endsWith(".zip"))?.browser_download_url
                  : "/traducciones/"}
              >
                <span>
                  <b>{item.name}</b>
                  <small>{item.language} · Windows x64</small>
                </span>
                <strong>Descargar ↓</strong>
              </a>
            ))}
            <Diary brief />
          </div>
        </>
      );
    case "traducciones":
      return translations.map((item) => (
        <Translation key={item.repo} item={item} />
      ));
    case "proyectos":
      return (
        <>
          <Threads />
          <article>
            <h2>Traducciones</h2>
            {translations.map((t) => (
              <a key={t.repo} className="row" href={"/traducciones/#" + t.repo}>
                {t.name} · {t.language}
              </a>
            ))}
          </article>
          <Diary brief />
        </>
      );
    case "devlog":
      return <Diary />;
    case "sobre-mi":
      return (
        <article>
          <h2>Sobre mí</h2>
          <section>
            Soy AKUMI, desarrollador independiente, traductor de videojuegos, productor musical y estudiante de Ingeniería en Sistemas Computacionales de México. Me interesan la programación, la ingeniería inversa, la preservación de videojuegos, la localización al español latinoamericano y la producción musical. Aprendo por mi cuenta experimentando con software para entender cómo funcionan los juegos y hacer accesibles obras sin traducción oficial. Este sitio es mi espacio personal, portafolio, archivo de proyectos y diario de desarrollo.<h3>Intereses</h3>Me interesan la cultura japonesa, las novelas visuales, el horror psicológico, la literatura existencialista y la estética de los videojuegos de principios de los años 2000.<h3>En mis audífonos</h3>Como productor musical uso el alias AKUMI-P y como cantante, AKAZUK1N. En GitHub soy @AKUUMI. Mis influencias incluyen Vocaloid, la música electrónica japonesa, el rock alternativo y la música experimental.<h3>Proyectos</h3>Mis traducciones publicadas al español latinoamericano incluyen Touhou Mystia’s Izakaya y Sister Other Paranoia. Esta última fue realizada junto a Yūki utilizando Localization Studio, mi propio framework de localización.
            <p>Akari CLI permite ver anime desde la terminal. NEKOPARA Vol. 2 para PS3 es un proyecto privado de portabilidad e ingeniería inversa que desarrollo de forma experimental.</p>
            <p>También hago proyectos por diversión, como The Velvet Archive, un archivo dedicado a los sistemas de fusión de Persona.</p>
            <p>
              <a href={gh}>GitHub · @AKUUMI ⟶</a>
            </p>
          </section>
        </article>
      );
    case "links":
      return (
        <article>
          <h2>Links</h2>
          <section>
            <a href={gh}>GitHub</a>
            {" · "}　<a href={translations[0].nexus}>Nexus Mods</a>
            <h3>リンク集</h3>
            <div className="banners">
              {friends.map(([name, url]) => (
                <a href={url} key={url}>
                  {name}
                </a>
              ))}
            </div>
          </section>
        </article>
      );
    default:
      return (
        <article>
          <h2>404 · Se perdió la señal</h2>
          <section>
            <a href="/">Volver al inicio</a>
          </section>
        </article>
      );
  }
}
export function App({ initial }: { initial: string }) {
  const [path, set] = useState(initial);
  const [dark, toggle] = useState(false);

  const active = paths.indexOf(path.split("/")[0]);
  useEffect(() => {
    const key = href(path) as keyof typeof pages;
    const [title, description] = pages[key] ?? ["404 · AKUMI", "Se perdió la señal."];
    const url = new URL(key, location.origin).href;
    document.title = title;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href = url;
    for (const tag of document.querySelectorAll<HTMLMetaElement>('meta[name="description"],meta[property^="og:"],meta[name^="twitter:"]')) {
      const field = (tag.name || tag.getAttribute("property"))?.split(":").pop();
      if (field === "title") tag.content = title;
      if (field === "description") tag.content = description;
      if (field === "url") tag.content = url;
      if (field === "type") tag.content = path === "sobre-mi" ? "profile" : "website";
    }
    const script = document.querySelector('script[type="application/ld+json"]')!;
    const data = JSON.parse(script.textContent!);
    const page = data["@graph"][2];
    Object.assign(page, {name:title, description, url, "@type":path === "sobre-mi" ? "ProfilePage" : "WebPage"});
    if (path === "sobre-mi") page.mainEntity = {"@id":data["@graph"][0]["@id"]};
    else delete page.mainEntity;
    script.textContent = JSON.stringify(data);
  }, [path]);
  useEffect(() => {
    let current = path;
    function navigate() {
      normalizeLegacyRoute();
      if (route() === current) return;
      current = route();
      const update = () => {
        flushSync(() => set(route()));
        document.querySelector("main")?.focus({ preventScroll: true });
        if (scrollY > 180) window.scrollTo(0, 0);
      };
      if (
        document.startViewTransition &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        document.startViewTransition(update);
      else update();
    }
    function follow(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const link = event.target instanceof Element && event.target.closest("a");
      if (!link || link.target || link.hasAttribute("download")) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || url.hash || url.search || !Object.hasOwn(pages, url.pathname)) return;
      event.preventDefault();
      if (url.pathname === location.pathname && !location.hash) return;
      history.pushState(null, "", url);
      navigate();
    }
    document.addEventListener("click", follow);
    window.addEventListener("popstate", navigate);
    window.addEventListener("hashchange", navigate);
    return () => {
      document.removeEventListener("click", follow);
      window.removeEventListener("popstate", navigate);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  return (
    <div className={dark ? "shell night" : "shell"}>
      <a
        className="skip"
        href={href(path)}
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <header>
        <h1 aria-label="ＡＫＵＭＩ">AKUMI</h1>
        <span>ε　壊れそう　з</span>
        <button
          aria-label="Tirar del lazo"
          aria-pressed={dark}
          onClick={() => toggle(!dark)}
        />
      </header>
      <div className="layout">
        <aside className="left">
          <nav aria-label="Principal">
            {menu.map((n, i) => (
              <a
                key={n}
                aria-current={active === i ? "page" : undefined}
                href={href(paths[i])}
              >
                <i aria-hidden="true">{["♛", "❦", "♧", "❧", "♡", "✧"][i]}</i>
                {n}
              </a>
            ))}
          </nav>
          <Profile />
        </aside>
        <main tabIndex={-1}>
          <div key={path}>
            <Page path={path} />
          </div>
        </main>
        <aside className="right">
          <div className="scrap">
            <h2>Favoritos</h2>
            <span>GUMI</span>
            <span>NEKOPARA</span>
            <span>Lain</span>
          </div>
          <div className="stamps">
            <a href="/proyectos/akari/">akari-cli</a>
            {friends.slice(0, 3).map(([name, url]) => (
              <a key={url} href={url}>
                {name}
              </a>
            ))}
          </div>
        </aside>
      </div>
      <footer>♱　୨୧　♱</footer>
    </div>
  );
}
