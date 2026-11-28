"""Construit le site publié sur GitHub Pages, avec toutes les anciennes versions.

- la version actuelle (le commit en cours) est copiée à la racine du site ;
- chaque commit qui contient un index.html est copié dans versions/<commit court>/ ;
- versions/versions.json liste ces commits (date, message) pour le menu Options ;
- un petit bandeau est ajouté dans les pages des anciennes versions pour changer de
  version ou revenir à la version actuelle.

Lancé par .github/workflows/pages.yml à chaque envoi sur main.
Pour l'essayer en local : python3 .github/construire_site.py _site
"""
import io
import json
import os
import shutil
import subprocess
import sys
import tarfile
from datetime import datetime

try:
    from zoneinfo import ZoneInfo
    PARIS = ZoneInfo("Europe/Paris")
except Exception:  # pas de base de fuseaux : on garde l'heure du commit
    PARIS = None

SORTIE = sys.argv[1] if len(sys.argv) > 1 else "_site"


def git(*args, binaire=False):
    r = subprocess.run(["git", *args], check=True, capture_output=True)
    return r.stdout if binaire else r.stdout.decode("utf-8")


def extraire(commit, dossier):
    os.makedirs(dossier, exist_ok=True)
    with tarfile.open(fileobj=io.BytesIO(git("archive", commit, binaire=True))) as t:
        t.extractall(dossier, filter="data") if hasattr(tarfile, "data_filter") else t.extractall(dossier)
    shutil.rmtree(os.path.join(dossier, ".github"), ignore_errors=True)


BANDEAU = """
<!-- Ajouté à la publication : bandeau des anciennes versions -->
<style>
#bv{position:fixed;left:8px;bottom:8px;z-index:2147483647;display:flex;align-items:center;gap:6px;padding:4px;border-radius:12px;background:rgba(17,19,23,.94);border:1px solid #2a2d33;box-shadow:0 8px 24px rgba(0,0,0,.5);font:600 12px Inter,system-ui,sans-serif;color:#f2f3f5}
@media (max-width:500px){#bv{bottom:92px}}
#bv button,#bv a,#bv select{height:30px;border-radius:8px;font:inherit;display:flex;align-items:center}
#bv-ouvrir{border:0;background:transparent;color:#f2f3f5;padding:0 8px;cursor:pointer;white-space:nowrap}
#bv-liste{max-width:180px;border:1px solid #2a2d33;background:#050608;color:#f2f3f5;padding:0 6px}
#bv-retour{padding:0 10px;background:#2BD67B;color:#04200F;text-decoration:none;white-space:nowrap}
#bv:not(.ouvert) #bv-liste,#bv:not(.ouvert) #bv-retour{display:none}
</style>
<div id="bv">
  <button type="button" id="bv-ouvrir" aria-expanded="false" title="Changer de version">&#8634; Version du __DATE__</button>
  <select id="bv-liste" aria-label="Version de l'appli"></select>
  <a id="bv-retour" href="#">Version actuelle</a>
</div>
<script>
(function () {
  var p = location.pathname, i = p.lastIndexOf('/versions/');
  if (i < 0) return;
  var racine = p.slice(0, i + 1), moi = '__COMMIT__';
  var bv = document.getElementById('bv'), ouvrir = document.getElementById('bv-ouvrir');
  ouvrir.addEventListener('click', function () {
    var o = bv.classList.toggle('ouvert');
    ouvrir.setAttribute('aria-expanded', String(o));
    ouvrir.innerHTML = o ? '&#10005;' : '&#8634; Version du __DATE__';
  });
  document.getElementById('bv-retour').href = racine + 'index.html';
  var liste = document.getElementById('bv-liste');
  fetch(racine + 'versions/versions.json').then(function (r) { return r.json(); }).then(function (vs) {
    liste.innerHTML = vs.map(function (v) {
      return '<option value="' + v.commit + '"' + (v.commit === moi ? ' selected' : '') + '>' + v.date + ' · ' + v.titre.replace(/</g, '&lt;') + (v.actuelle ? ' (actuelle)' : '') + '</option>';
    }).join('');
  }).catch(function () {});
  liste.addEventListener('change', function () {
    location.href = racine + 'versions/' + liste.value + '/index.html';
  });
})();
</script>
"""


def ajouter_bandeau(dossier, commit, date):
    morceau = BANDEAU.replace("__COMMIT__", commit).replace("__DATE__", date)
    for base, _, fichiers in os.walk(dossier):
        for f in fichiers:
            if not f.endswith(".html"):
                continue
            chemin = os.path.join(base, f)
            html = open(chemin, encoding="utf-8").read()
            i = html.rfind("</body>")
            html = html[:i] + morceau + html[i:] if i >= 0 else html + morceau
            open(chemin, "w", encoding="utf-8").write(html)


def date_lisible(iso):
    d = datetime.fromisoformat(iso)
    if PARIS:
        d = d.astimezone(PARIS)
    return d.strftime("%d/%m/%Y %H:%M")


shutil.rmtree(SORTIE, ignore_errors=True)
extraire("HEAD", SORTIE)

actuel = git("rev-parse", "--short=7", "HEAD").strip()
versions = []
for ligne in git("log", "--reverse", "--format=%h%x09%cI%x09%s", "--abbrev=7", "HEAD").splitlines():
    commit, iso, titre = ligne.split("\t", 2)
    if subprocess.run(["git", "cat-file", "-e", commit + ":index.html"], capture_output=True).returncode:
        continue  # commit sans site (par exemple le tout premier, avec seulement le README)
    date = date_lisible(iso)
    dossier = os.path.join(SORTIE, "versions", commit)
    extraire(commit, dossier)
    ajouter_bandeau(dossier, commit, date)
    versions.append({"commit": commit, "date": date, "titre": titre, "actuelle": commit == actuel})

versions.reverse()  # la plus récente d'abord
with open(os.path.join(SORTIE, "versions", "versions.json"), "w", encoding="utf-8") as f:
    json.dump(versions, f, ensure_ascii=False, indent=1)
print(len(versions), "versions publiées dans", SORTIE)
