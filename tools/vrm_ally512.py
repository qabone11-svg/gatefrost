"""Hinweis (Update 188): vrm.js enthält die Funktion sh5 – sie verkleinert die Bilder von Raid-Mitspielern auf 512 Pixel, bevor sie auf die Grafikkarte kommen."""
import os
print("sh5 vorhanden:", "function sh5(X)" in open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),"vrm.js"),encoding="utf-8").read())
