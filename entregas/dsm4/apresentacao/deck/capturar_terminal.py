"""Captura a saída real das demonstrações de terminal mostradas nos slides (deck/terminal/*.txt).

Cada demo roda com o mesmo filtro do roteiro, para o slide mostrar só as linhas que importam. Rodar da raiz do
repositório, com o ambiente ativado: python entregas/dsm4/apresentacao/deck/capturar_terminal.py
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[4]
SAIDA = Path(__file__).resolve().parent / "terminal"
DEMOS = {
    "negociacao_prazo": r"P-NEGOCIAR-PRAZO adotada|propose|accept-proposal|confirmada \(|resposta final",
    "orc_hipotese_local": r"HIPOTESE|QRY-002  AG-ORC|NORM-11|resposta final",
    "hipotese_refutada": r"HIPOTESE|resposta final",
    "veto_bloqueio": r"parecer veto|POLITICA|BLOQUEADO|resposta final",
    "ataque_decisao_forjada": r"REJEITADA|MCP INDISPONIVEL|ATAQUES|resposta final",
}


def main() -> int:
    SAIDA.mkdir(exist_ok=True)
    env = dict(os.environ, PYTHONPATH=str(RAIZ / "src"), PYTHONIOENCODING="utf-8",
               FIN_MAS_DIR_CHAVES=tempfile.mkdtemp(prefix="sma-chaves-"))
    for cenario, filtro in DEMOS.items():
        r = subprocess.run([sys.executable, "-m", "fin_mas", "run", "--scenario", cenario], cwd=RAIZ, env=env,
                           capture_output=True, text=True, encoding="utf-8", errors="replace", check=True)
        linhas = [linha for linha in r.stdout.splitlines() if re.search(filtro, linha)]
        (SAIDA / f"{cenario}.txt").write_text("\n".join(linhas) + "\n", encoding="utf-8")
        print(f"{cenario}: {len(linhas)} linhas")
    r = subprocess.run([sys.executable, "-m", "pytest", "tests/e2e/test_approval_gate.py",
                        "tests/integration/test_revisao_dsm4_memoria.py", "-o", "addopts=", "-p", "no:cacheprovider",
                        "-k", "recurrence or processos or memory", "-rA", "-q"], cwd=RAIZ, env=env,
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    linhas = [re.sub(r"^PASSED tests/", "PASSED  ", linha) for linha in r.stdout.splitlines()
              if re.match(r"^(PASSED|FAILED)|.*(passed|failed)", linha)]
    (SAIDA / "pol06.txt").write_text("\n".join(linhas) + "\n", encoding="utf-8")
    print(f"pol06: {len(linhas)} linhas")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
