#!/usr/bin/env python3
"""Importa as tábuas de maré da Marinha (PDFs do CHM) para o tabua-marinha.sqlite (maré v2).

Uma vez por ano, quando a Marinha publica o ano seguinte (em 2026 os PDFs de 2027 saíram em
outubro), alguém baixa os PDFs de todos os portos numa pasta e roda:

    python3 -m venv .venv-mare && .venv-mare/bin/pip install -r scripts/tides/marinha/requirements.txt
    .venv-mare/bin/python scripts/tides/marinha/importar.py "<pasta com os PDFs>" 2027

O que faz:
  1. Lê cada PDF (texto, não imagem) e extrai preamares e baixa-mares dia a dia.
  2. Confere cada PDF: ano certo (dia da semana de todos os dias bate com o ano), 365/366 dias,
     horários em ordem, alturas plausíveis, nenhum número que ficou sem par hora/altura.
  3. Casa cada PDF com o porto do ano anterior no arquivo, pelo nome (é o nome que o app usa
     em HARBORS, services/tide.js). PDF sem par vira aviso e não entra.
  4. Grava o ano (substitui se já existir) e roda a validação do app
     (node scripts/tides/check-marinha.js). Se algo falhar, o arquivo não é alterado.

Primeira vez (sem tabua-marinha.sqlite): use --semente taubinha.sqlite para copiar os anos que
já temos de lá (mesma fonte oficial; conferido idêntico ao PDF em Santos 2026).

Ver BEACHES.md, "Maré: como se mantém".
"""
import argparse
import calendar
import glob
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import unicodedata

import pdfplumber

API_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../.."))
DEFAULT_DB = os.path.join(API_DIR, "tabua-marinha.sqlite")

MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho",
         "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]
WD = r"(SEG|TER|QUA|QUI|SEX|SÁB|SAB|DOM)"
WD_PDF = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"]
WD_DB = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"]
LEVEL_RANGE = (-1.5, 8.5)   # mesmo limite do sync.js; São Luís passa de 6 m
IGNORAR = {"DG6-63", "DG6-DG", "64", "Original"}  # rodapé do formulário da Marinha


# ---------------------------------------------------------------- leitura do PDF

def _min(s):
    s = s.replace("'", "")
    return float(s) if s else 0.0


def ler_cabecalho(text):
    h = {}
    m = re.search(r"Latitude\s+(\d+)°\s*([\d'.]*)\s*([NS])\s+Longitude\s+(\d+)°\s*([\d'.]*)\s*([EW])", text)
    if m:
        lat = int(m.group(1)) + _min(m.group(2)) / 60
        lon = int(m.group(4)) + _min(m.group(5)) / 60
        h["lat"] = -lat if m.group(3) == "S" else lat
        h["lng"] = -lon if m.group(6) == "W" else lon
        h["lat_txt"] = f"{m.group(1)}° {m.group(2)} {m.group(3)}".replace("  ", " ")
        h["lng_txt"] = f"{m.group(4)}° {m.group(5)} {m.group(6)}".replace("  ", " ")
    m = re.search(r"Fuso\s+(?:UTC\s+)?([-+]\d+(?:[.,]\d+)?)", text)
    h["fuso"] = float(m.group(1).replace(",", ".")) if m else None
    m = re.search(r"\b(DHN|CHM)\b\s+(\d+)\s+Componentes", text)
    h["instituicao"] = m.group(1) if m else "CHM"
    m = re.search(r"Médio\s+(-?[\d.,]+)\s*m", text)
    h["nivel_medio"] = float(m.group(1).replace(",", ".")) if m else None
    m = re.search(r"Carta\s+(\S+)", text)
    h["carta"] = m.group(1) if m else ""
    t = re.sub(r"^\s*\d+\s*\n", "", text.split("Latitude")[0])
    h["titulo"] = " ".join(t.split())
    return h


def ler_pdf(path):
    """Devolve cabeçalho, extremos [(mês, dia, hh, mm, nível)], dias da semana lidos e avisos."""
    pdf = pdfplumber.open(path)
    out = {"arquivo": os.path.basename(path), "extremos": [], "avisos": [], "semana": []}
    for pi, page in enumerate(pdf.pages):
        if pi == 0:
            out.update(ler_cabecalho(page.extract_text() or ""))
        # y_tolerance baixo: nos portos de maré mista (até 8 extremos/dia) as linhas ficam
        # a ~5 pt uma da outra e o padrão (3) junta números de linhas vizinhas.
        words = page.extract_words(y_tolerance=1)
        meses = sorted([w for w in words if w["text"] in MESES], key=lambda w: w["x0"])
        colunas = sorted([w for w in words if w["text"] == "HORA"], key=lambda w: w["x0"])
        if len(meses) != 4 or len(colunas) != 8:
            out["avisos"].append(f"página {pi + 1}: layout inesperado ({len(meses)} meses, {len(colunas)} colunas)")
            continue
        topo = colunas[0]["bottom"]
        col_x = [c["x0"] for c in colunas]
        num_mes = [MESES.index(m["text"]) + 1 for m in meses]

        toks = []
        for w in words:
            if w["top"] <= topo + 1:
                continue
            m = re.fullmatch(WD + r"(\d{4})", w["text"])  # "DOM0816" vem grudado
            if m:
                toks.append(dict(w, text=m.group(1)))
                toks.append(dict(w, text=m.group(2), x0=w["x0"] + 20))
            else:
                toks.append(w)

        por_col = {c: [] for c in range(8)}
        for t in toks:
            for c in range(7, -1, -1):
                if t["x0"] >= col_x[c] - 22:
                    por_col[c].append(t)
                    break

        # Cada página tem 4 meses, cada mês em 2 colunas (dias 1–16 e 17–31).
        for c in range(8):
            mes = num_mes[c // 2]
            # agrupa em linhas (o número do dia fica ~1,5 pt abaixo do horário) e ordena pelo x
            linhas, atual = [], []
            for t in sorted(por_col[c], key=lambda t: t["top"]):
                if atual and t["top"] - atual[0]["top"] > 2.0:
                    linhas.append(atual)
                    atual = []
                atual.append(t)
            if atual:
                linhas.append(atual)
            dia, hora = None, None
            for t in (t for ln in linhas for t in sorted(ln, key=lambda t: t["x0"])):
                s = t["text"]
                if re.fullmatch(WD, s):
                    if dia is not None:
                        out["semana"].append((mes, dia, s.replace("SAB", "SÁB")))
                elif re.fullmatch(r"\d{2}", s) and t["x0"] < col_x[c] - 5:
                    dia, hora = int(s), None
                elif re.fullmatch(r"\d{4}", s):
                    hora = s
                elif re.fullmatch(r"-?\d+[.,]\d{2}", s) and hora is not None and dia is not None:
                    out["extremos"].append((mes, dia, int(hora[:2]), int(hora[2:]), float(s.replace(",", "."))))
                    hora = None
                elif s not in IGNORAR:
                    out["avisos"].append(f"página {pi + 1}: número solto {s!r}")
    out["extremos"].sort()
    return out


def conferir(r, ano):
    """Problemas que impedem o PDF de entrar."""
    p = list(r["avisos"])
    certos = sum(1 for mes, dia, wd in r["semana"] if WD_PDF[calendar.weekday(ano, mes, dia)] == wd)
    if not r["semana"] or certos < len(r["semana"]):
        anos = [y for y in range(ano - 3, ano + 4)
                if all(WD_PDF[calendar.weekday(y, m, d)] == wd for m, d, wd in r["semana"]
                       if not (m == 2 and d == 29 and not calendar.isleap(y)))]
        p.append(f"dias da semana não batem com {ano} ({certos}/{len(r['semana'])}); parece ser {anos or '?'}")
    dias = {(m, d) for m, d, *_ in r["extremos"]}
    n_dias = 366 if calendar.isleap(ano) else 365
    if len(dias) != n_dias:
        p.append(f"{len(dias)} dias lidos (esperado {n_dias})")
    for m, d, hh, mm, lv in r["extremos"]:
        if not (0 <= hh < 24 and 0 <= mm < 60):
            p.append(f"{d:02d}/{m:02d}: horário inválido {hh:02d}{mm:02d}")
        if not (LEVEL_RANGE[0] <= lv <= LEVEL_RANGE[1]):
            p.append(f"{d:02d}/{m:02d}: altura fora da faixa ({lv} m)")
    seq = [e[:4] for e in r["extremos"]]
    if len(set(seq)) != len(seq):
        p.append("horário repetido")
    if r.get("fuso") is None or r.get("nivel_medio") is None:
        p.append("cabeçalho incompleto (fuso ou nível médio)")
    return p


# ---------------------------------------------------------------- gravação

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().upper()
    s = re.sub(r"\s*-\s*(20\d\d).*$", "", s)
    s = re.sub(r"[^A-Z0-9 ]", " ", s)
    s = re.sub(r"\b(ESTADO|EST|DO|DA|DE|DOS|DAS|R|CAP|PORTOS|PORTO|DEL)\b", " ", s)
    return set(s.split())


def parecido(a, b):
    a, b = norm(a), norm(b)
    return len(a & b) / len(a | b) if a | b else 0.0


def apagar_ano(db, ano):
    ids = f"SELECT id FROM data_mare WHERE year = {int(ano)}"
    meses = f"SELECT id FROM month_data WHERE data_mare_id IN ({ids})"
    dias = f"SELECT id FROM day_data WHERE month_data_id IN ({meses})"
    db.execute(f"DELETE FROM hour_data WHERE day_data_id IN ({dias})")
    db.execute(f"DELETE FROM day_data WHERE id IN ({dias})")
    db.execute(f"DELETE FROM month_data WHERE id IN ({meses})")
    db.execute(f"DELETE FROM geo_location WHERE data_mare_id IN ({ids})")
    db.execute(f"DELETE FROM data_mare WHERE id IN ({ids})")


def proximo_id(db, tabela):
    return db.execute(f"SELECT COALESCE(MAX(id), 0) + 1 FROM {tabela}").fetchone()[0]


def gravar_porto(db, ano, ref, r):
    """ref = (harbor_name, state, id_harbor_state, geo) do porto casado no ano anterior."""
    nome, uf, codigo, geo = ref
    dm = proximo_id(db, "data_mare")
    db.execute("INSERT INTO data_mare (id, year, harbor_name, state, timezone, card, data_collection_institution, "
               "mean_level, id_harbor_state) VALUES (?,?,?,?,?,?,?,?,?)",
               (dm, ano, nome, uf, "UTC %+05.1f" % r["fuso"], r["carta"], r["instituicao"], r["nivel_medio"], codigo))
    if geo:
        db.execute("INSERT INTO geo_location (id, data_mare_id, lat, lng, decimal_lat, decimal_lng, lat_direction, "
                   "lng_direction, geo_hash) VALUES (?,?,?,?,?,?,?,?,?)", (proximo_id(db, "geo_location"), dm) + tuple(geo))
    por_mes = {}
    for m, d, hh, mm, lv in r["extremos"]:
        por_mes.setdefault(m, {}).setdefault(d, []).append((f"{hh:02d}:{mm:02d}:00", lv))
    mid, did, hid = proximo_id(db, "month_data"), proximo_id(db, "day_data"), proximo_id(db, "hour_data")
    for m in sorted(por_mes):
        db.execute("INSERT INTO month_data (id, data_mare_id, month_name, month) VALUES (?,?,?,?)", (mid, dm, MESES[m - 1], m))
        for d in sorted(por_mes[m]):
            db.execute("INSERT INTO day_data (id, month_data_id, weekday_name, day) VALUES (?,?,?,?)",
                       (did, mid, WD_DB[calendar.weekday(ano, m, d)], d))
            for h, lv in por_mes[m][d]:
                db.execute("INSERT INTO hour_data (id, day_data_id, hour, level) VALUES (?,?,?,?)", (hid, did, h, lv))
                hid += 1
            did += 1
        mid += 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pasta", help="pasta com os PDFs da Marinha de um ano")
    ap.add_argument("ano", type=int)
    ap.add_argument("--db", default=DEFAULT_DB)
    ap.add_argument("--semente", help="SQLite de onde copiar os anos anteriores se --db ainda não existe (ex.: taubinha.sqlite)")
    ap.add_argument("--dry-run", action="store_true", help="só confere, não grava")
    a = ap.parse_args()

    pdfs = sorted(glob.glob(os.path.join(a.pasta, "*.pdf")) + glob.glob(os.path.join(a.pasta, "*.PDF")))
    if not pdfs:
        sys.exit(f"Nenhum PDF em {a.pasta}")

    if not os.path.exists(a.db):
        if not a.semente:
            sys.exit(f"{a.db} não existe. Na primeira vez, passe --semente taubinha.sqlite")
        print(f"Criando {os.path.basename(a.db)} a partir de {a.semente}")
    base = a.db if os.path.exists(a.db) else a.semente

    # trabalha numa cópia; só substitui o arquivo de verdade no fim, se tudo passar
    tmpdir = tempfile.mkdtemp()
    tmp = os.path.join(tmpdir, "tabua.sqlite")
    shutil.copy(base, tmp)
    db = sqlite3.connect(tmp)
    if base == a.semente:
        for (y,) in db.execute("SELECT DISTINCT year FROM data_mare WHERE year >= ?", (a.ano,)).fetchall():
            apagar_ano(db, y)

    ano_ref = db.execute("SELECT MAX(year) FROM data_mare WHERE year < ?", (a.ano,)).fetchone()[0]
    if ano_ref is None:
        sys.exit("Sem ano anterior no arquivo para casar os nomes dos portos.")
    refs = db.execute("SELECT id, harbor_name, state, id_harbor_state FROM data_mare WHERE year = ? ORDER BY id",
                      (ano_ref,)).fetchall()

    lidos, erros, usados = [], 0, {}
    print(f"\nConferindo {len(pdfs)} PDFs de {a.ano} (nomes casados com {ano_ref}):\n")
    for f in pdfs:
        r = ler_pdf(f)
        probs = conferir(r, a.ano)
        nome = os.path.basename(f)[:70]
        if probs:
            erros += 1
            print(f"  ERRO  {nome}")
            for p in probs[:6]:
                print(f"          {p}")
            continue
        melhor = max(refs, key=lambda x: parecido(r["titulo"], x[1]))
        nota = parecido(r["titulo"], melhor[1])
        dias = len({(m, d) for m, d, *_ in r["extremos"]})
        if nota < 0.5:
            print(f"  AVISO {nome}\n          sem porto equivalente em {ano_ref} (fica de fora): {r['titulo']}")
            continue
        if melhor[0] in usados:
            erros += 1
            print(f"  ERRO  {nome}\n          mesmo porto que {usados[melhor[0]]}: {melhor[1]}")
            continue
        usados[melhor[0]] = nome
        geo = db.execute("SELECT lat, lng, decimal_lat, decimal_lng, lat_direction, lng_direction, geo_hash "
                         "FROM geo_location WHERE data_mare_id = ?", (melhor[0],)).fetchone()
        lidos.append(((melhor[1], melhor[2], melhor[3], geo), r))
        print(f"  ok    {melhor[2]}  {melhor[1][:58]:58} {dias} dias, {len(r['extremos'])} extremos")

    faltando = [x[1] for x in refs if x[0] not in usados]
    if faltando:
        print(f"\nPortos de {ano_ref} sem PDF de {a.ano}:")
        for n in faltando:
            print(f"  - {n}")
    if erros:
        sys.exit(f"\n{erros} PDF(s) com erro. Nada foi gravado. Corrija (ou baixe de novo) e rode outra vez.")

    if a.dry_run:
        print(f"\n--dry-run: {len(lidos)} portos de {a.ano} passariam a valer. Nada foi gravado.")
        return

    apagar_ano(db, a.ano)
    for ref, r in lidos:
        gravar_porto(db, a.ano, ref, r)
    db.commit()
    db.execute("VACUUM")
    db.close()

    # validação do app (mesma regra que o runtime e o GitHub Actions usam)
    chk = subprocess.run(["node", os.path.join(API_DIR, "scripts/tides/check-marinha.js")],
                         env={**os.environ, "TIDES_MARINHA_DB": tmp}, cwd=API_DIR)
    if chk.returncode != 0:
        sys.exit("\nA validação do app recusou o arquivo. Nada foi gravado.")
    shutil.move(tmp, a.db)
    print(f"\nGravado {os.path.relpath(a.db, API_DIR)} com {len(lidos)} portos de {a.ano}. "
          f"Falta só commit + push (a Vercel sobe sozinha).")


if __name__ == "__main__":
    main()
