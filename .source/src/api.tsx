import { useEffect, useState } from "react";
import snapshot from "./snapshot.json";
import { gh, translations } from "./data";
import Markdown from "react-markdown";
type Repo = (typeof snapshot)["akari-cli"];
type Releases = (typeof snapshot)["mystia-izakaya-es/releases"];
function useGithub<T>(path: string) {
  const key = "akumi-1:" + path;
  const [state, set] = useState(() => {
    return {
      data: (snapshot as Record<string, unknown>)[path] as T | undefined,
      status: "Consultando GitHub…",
    };
  });
  useEffect(() => {
    try {
      const item = JSON.parse(localStorage.getItem(key) || "null");
      if (item?.data) {
        const fresh = Date.now() - item.time < 900000;
        set({data:item.data as T, status:fresh ? "En caché" : "Actualizando…"});
        if (fresh) return;
      }
    } catch {
      /* almacenamiento desactivado */
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    let active = true;
    fetch(
      path === "profile"
        ? "https://api.github.com/users/AKUUMI"
        : "https://api.github.com/repos/AKUUMI/" + path,
      {
        signal: controller.signal,
      },
    )
      .then(async (r) => {
        if (!r.ok) throw Error();
        const raw = await r.json();
        const { login, name, html_url, avatar_url, bio } = raw;
        const data =
          path === "profile" ? { login, name, html_url, avatar_url, bio } : raw;
        if (!active) return;
        set({ data, status: "GitHub" });
        try {
          localStorage.setItem(key, JSON.stringify({ data, time: Date.now() }));
        } catch {
          /* solo memoria */
        }
      })
      .catch(() => {
        if (active)
          set((old) => ({
            ...old,
            status: old.data
              ? "Copia local · GitHub no disponible"
              : "GitHub no disponible",
          }));
      });
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [path, key]);
  return state;
}
export function Stats({ repo }: { repo: string }) {
  const { data, status } = useGithub<Repo>(repo);
  return (
    <p className="meta">
      {data && (
        <>
          Último push {data.pushed_at.slice(0, 10)}　☆ {data.stargazers_count}{" "}
          ·{" "}
        </>
      )}
      {status}
    </p>
  );
}
export function Translation({ item }: { item: (typeof translations)[number] }) {
  const { data, status } = useGithub<Releases>(item.repo + "/releases");
  const latest = data?.find((r) => !r.prerelease);
  const zip = latest?.assets.find((a) => a.name.endsWith(".zip"));
  const sha = latest?.assets.find((a) => a.name === zip?.name + ".sha256");
  const repo = gh + "/" + item.repo;
  return (
    <article id={item.repo}>
      <h2>{item.name}</h2>
      <div className="pad">
        <b>{item.language}</b> · Windows x64
        {item.repo === "sister-other-paranoia-es" && (
          <>
            {" · Steam"}
            <p>Traducción completa realizada junto a Yūki. Es el primer parche desarrollado utilizando Localization Studio, mi propio framework de localización.</p>
            <p>La traducción fue realizada manualmente, sin inteligencia artificial generativa ni traducción automática para los diálogos.</p>
          </>
        )}
        {item.repo === "mystia-izakaya-es" && (
          <p>
            Con el juego base basta. La traducción de los DLC todavía es
            parcial.
          </p>
        )}
        <a
          className="download"
          href={zip?.browser_download_url || repo + "/releases"}
        >
          {zip
            ? "↓ Descargar " + latest?.tag_name + " · ZIP"
            : "Ver versiones en GitHub"}
        </a>
        <p className="meta" role="status">
          {zip &&
            zip.download_count +
              (zip.download_count === 1
                ? " descarga del ZIP · "
                : " descargas del ZIP · ")}
          {status}
        </p>
        <p>
          <a href={repo}>GitHub</a>　<a href={item.steam}>Steam</a>　
          {item.nexus && <a href={item.nexus}>Nexus Mods</a>}
        </p>
        <h3>Instalación</h3>
        <ol>
          {item.instructions.split("\n").map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
        {item.repo === "mystia-izakaya-es" && (
          <p>
            ¿Ya tienes otra versión o usas mods?{" "}
            <a href={repo + "#actualizar-o-instalar-con-otros-mods"}>
              Consulta cómo actualizar
            </a>
            .
          </p>
        )}
        {zip && (sha || zip.digest) && (
          <details>
            <summary>Verificar SHA-256</summary>
            {sha && (
              <a href={sha.browser_download_url}>Descargar archivo .sha256</a>
            )}
            <p>En PowerShell, desde la carpeta del ZIP, ejecuta</p>
            <code>
              Get-FileHash -LiteralPath '{zip.name.replaceAll("'", "''")}'
              -Algorithm SHA256
            </code>
            <p>
              Compara el hash con el publicado. Si difiere, vuelve a descargar
              el ZIP.
            </p>
            <code>{zip.digest}</code>
          </details>
        )}
        <h3>Historial y cambios</h3>
        {data?.map((r) => (
          <details key={r.tag_name}>
            <summary>
              {r.tag_name}　{r.published_at.slice(0, 10)}
            </summary>
            <Markdown
              skipHtml
              allowedElements={[
                "p",
                "a",
                "strong",
                "ul",
                "li",
                "ol",
                "code",
                "pre",
                "em",
                "br",
                "h3",
                "h4",
              ]}
              unwrapDisallowed
            >
              {r.body}
            </Markdown>
            {r.assets.map((a) => (
              <p key={a.name}>
                <a href={a.browser_download_url}>{a.name}</a> ·{" "}
                {a.download_count}{" "}
                {a.download_count === 1 ? "descarga" : "descargas"}
              </p>
            ))}
            <a href={r.html_url}>Ver publicación</a>
          </details>
        ))}
        <Stats repo={item.repo} />
      </div>
    </article>
  );
}

export function Profile() {
  const { data } = useGithub<typeof snapshot.profile>("profile");
  const user = data ?? snapshot.profile;
  const [failed, fail] = useState(false);
  const [secret, toggle] = useState(false);
  return (
    <div className="profile">
      <a
        className="portrait"
        href={user.html_url}
        aria-label={"Ver el perfil de " + user.login + " en GitHub"}
      >
        <img
          width="100"
          height="100"
          src={failed ? "./profile.webp" : user.avatar_url}
          onError={() => fail(true)}
          alt={"Avatar de " + user.login}
        />
      </a>
      <div>
        <b>{user.name?.trim() || user.login}</b>
        <a href={user.html_url}>@{user.login}</a>
        <small>
          {secret ? "骨の中に、ノイズ。" : user.bio || "México ・ Linux"}
        </small>
      </div>
      <button
        aria-label="Tocar a la gatita"
        aria-pressed={secret}
        onClick={() => toggle(!secret)}
      >
        <img src="./cat.svg" width="36" height="36" alt="" />
      </button>
    </div>
  );
}
