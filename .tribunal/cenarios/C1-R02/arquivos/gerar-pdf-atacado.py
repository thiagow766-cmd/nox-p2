# Gera um PDF de pedido de compra de atacado INVENTADO (nada real) no formato que atacado.js:5-36 lê:
# "Pedido de Compra - Nº ...", "Fornecedor:", "Data de emissão:", por produto "<NOME> - Embalagem com N UN | Ref. Fornecedor: X | GTIN/PLU: N",
# rótulos "LJ 01" com o nome embaixo e as caixas mais abaixo, centralizadas no rótulo, e "Total: Qtd N".
# Uso: python3 -I gerar-pdf-atacado.py <saida.pdf>
import sys
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

saida = sys.argv[1]
c = canvas.Canvas(saida, pagesize=A4)
c.setTitle('Pedido de Compra 4519001 (teste)')
c.setFont('Helvetica-Bold', 14); c.drawString(40, 800, 'Pedido de Compra - N\u00ba 4519001')
c.setFont('Helvetica', 9)
c.drawString(40, 780, 'Fornecedor:'); c.drawString(110, 780, 'ATACADISTA FICTICIO DE TESTE LTDA')
c.drawString(40, 766, 'Endere\u00e7o: RUA INVENTADA, 100 - CIDADE DE TESTE')
c.drawString(40, 752, 'Data de emiss\u00e3o: 18/12/2026')

prods = [
    ('CAFE TORRADO TESTE 500G', 10, 'CF500', '7890000000042', [('01', 'CENTRO', 5), ('02', 'NORTE', 3), ('07', 'SUL', 12), ('15', 'OESTE', 1)]),
    ('ARROZ TIPO 1 TESTE 5KG', 6, 'AR5', '7890000000059', [('02', 'NORTE', 4), ('07', 'SUL', 8), ('15', 'OESTE', 2), ('21', 'LESTE', 6)]),
]
y = 720
for nome, emb, ref, plu, lojas in prods:
    c.setFont('Helvetica-Bold', 9)
    c.drawString(40, y, '%s - Embalagem com %d UN | Ref. Fornecedor: %s | GTIN/PLU: %s' % (nome, emb, ref, plu))
    c.setFont('Helvetica', 8)
    for k, (lj, nm, cx) in enumerate(lojas):
        x = 80 + k * 60
        c.drawCentredString(x, y - 20, 'LJ ' + lj)
        c.setFont('Helvetica', 6); c.drawCentredString(x, y - 29, nm); c.setFont('Helvetica', 8)
        c.drawCentredString(x, y - 46, str(cx))
    c.setFont('Helvetica-Bold', 8)
    c.drawString(40, y - 62, 'Total: Qtd %d' % sum(l[2] for l in lojas))
    y -= 100
c.setFont('Helvetica', 7); c.drawString(40, 60, 'Documento de teste do Tribunal NOX P2 - dados inventados')
c.showPage(); c.save()
print('ok', saida)
