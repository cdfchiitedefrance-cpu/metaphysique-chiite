// Construit la liste des catégories à partir des fichiers de src/_data/categories/
import fs from "node:fs";
import path from "node:path";

const COULEURS = { rouge: "--r", orange: "--o", jaune: "--y", vert: "--g", bleu: "--b", violet: "--v" };
const CYCLE = ["--r", "--o", "--y", "--g", "--b", "--v"];

export default function () {
  const dir = path.join(process.cwd(), "src/_data/categories");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      return { id: f.replace(/\.json$/, ""), fr: d.title || "", ar: d.arabe || "", ordre: Number(d.ordre) || 999, couleur: d.couleur, description: d.description || "" };
    })
    .sort((a, b) => a.ordre - b.ordre || a.fr.localeCompare(b.fr, "fr"))
    .map((c, i) => ({ ...c, k: COULEURS[c.couleur] || CYCLE[i % CYCLE.length], court: c.fr.replace(/^(La |Le |Les |L'|L’)/, "") }));
}
