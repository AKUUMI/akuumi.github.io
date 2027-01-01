export const gh = "https://github.com/AKUUMI";
export const projects = [
  {
    id: "akari",
    name: "akari-cli",
    kind: "Terminal",
    status: "Código público",
    description: "Cliente en español para ver anime desde la terminal.",
    repo: "akari-cli",
    link: gh + "/akari-cli",
    label: "Código y documentación",
  },
  {
    id: "the-velvet-archive",
    name: "The Velvet Archive",
    kind: "Archivo",
    status: "Proyecto experimental",
    description: "Una enciclopedia digital de las fusiones de Persona 3 Reload, Persona 4 Golden y Persona 5 Royal.",
    repo: "the-velvet-archive",
    link: "https://akuumi.github.io/the-velvet-archive/",
    label: "Visitar The Velvet Archive",
  },
];
export const translations = [
  {
    name: "Touhou Mystia’s Izakaya",
    repo: "mystia-izakaya-es",
    language: "Español latino",
    steam: "https://store.steampowered.com/app/1584090/",
    nexus: "https://www.nexusmods.com/tohoumystiasizakaya/mods/7",
    instructions:
      "Cierra el juego. En Steam, haz clic derecho en el juego y elige Administrar → Explorar archivos locales.\nExtrae todo el ZIP junto a Touhou Mystia Izakaya.exe. Comprueba que ahí estén BepInEx y winhttp.dll.\nAbre el juego en English desde Steam. La primera carga puede tardar unos minutos.",
  },
  {
    name: "Sister Other Paranoia",
    repo: "sister-other-paranoia-es",
    language: "Español latino",
    steam: "https://store.steampowered.com/app/4240150/",
    instructions:
      "Guarda tu partida y cierra el juego. Si ya tienes otra versión del parche, ejecuta primero el Restaurar.cmd de esa versión.\nEn Steam, haz clic derecho en Sister Other Paranoia y selecciona Administrar → Explorar archivos locales.\nExtrae los cinco archivos del ZIP junto a SisterOtherParanoia.exe, sin crear otra subcarpeta.\nHaz doble clic en Instalar.cmd y espera el mensaje «Operación completada correctamente».\nAbre el juego y selecciona English para jugar en español latinoamericano.",
  },
];
export const friends = [
  ["Wired Sound", "https://fauux.neocities.org/"],
  ["Shiga", "https://shiga.neocities.org/"],
  ["Cinni", "https://cinni.net/"],
  ["LOCAL98", "https://local98.nekoweb.org/homepage.html"],
  ["MelonLand", "https://forum.melonland.net/"],
  ["Nekoweb", "https://nekoweb.org/"],
];
export const logs = Object.entries(
  import.meta.glob("./log/*.md", {
    eager: true,
    query: "?raw",
    import: "default",
  }),
)
  .sort()
  .reverse()
  .map(([file, raw]) => {
    const [category, title, ...lines] = String(raw).split(/\r?\n/);
    return {
      date: file.slice(-13, -3),
      category,
      title,
      body: lines.join("\n"),
    };
  });
